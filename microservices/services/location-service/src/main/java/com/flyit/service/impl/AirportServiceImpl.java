package com.flyit.service.impl;

import com.flyit.mapper.AirportMapper;
import com.flyit.model.Airport;
import com.flyit.model.City;
import com.flyit.payload.request.AirportRequest;
import com.flyit.payload.response.AirportResponse;
import com.flyit.repository.AirportRepository;
import com.flyit.repository.CityRepository;
import com.flyit.service.AirportService;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CachePut;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;
import org.springframework.data.redis.core.RedisTemplate;


@Service
@RequiredArgsConstructor
public class AirportServiceImpl implements AirportService {

    private final AirportRepository airportRepository;
    private final CityRepository cityRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private static final String ALL_AIRPORTS_KEY = "airports::all_ids";
    private static final String AIRPORT_PREFIX = "airports::";

    @Override
    @CachePut(value = "airports", key = "#result.id")
    @CacheEvict(value = "airportsByCity", allEntries = true)
    public AirportResponse createAirport(AirportRequest airportRequest) throws Exception {
        if (airportRepository.findByIataCode((airportRequest.getIataCode())).isPresent()) {
            throw new Exception("Airport wiht IATA code already exists");
        }
        City city = cityRepository.findById(airportRequest.getCityId()).orElseThrow(() -> new Exception("City not found"));

        Airport airport = AirportMapper.toEntity(airportRequest);
        airport.setCity(city);

        Airport savedAirport = airportRepository.save(airport);
        
        // Proactively append the new ID to the master list in Redis
        redisTemplate.opsForSet().add(ALL_AIRPORTS_KEY, savedAirport.getId());

        return AirportMapper.toResponse(savedAirport);
    }


    @Override
    @Cacheable(value = "airports", key = "#p0")
    public AirportResponse getAirportById(Long id) throws Exception {
        Airport airport = airportRepository.findById(id).orElseThrow(() -> new Exception("Airport not exists"));
        return AirportMapper.toResponse(airport);
    }

    @Override
    public List<AirportResponse> getAllAirports() {
        Set<Object> cachedIds = redisTemplate.opsForSet().members(ALL_AIRPORTS_KEY);

        // 2. CACHE MISS: The list doesn't exist in Redis yet
        if (cachedIds == null || cachedIds.isEmpty()) {
            return buildAndCacheMasterList();
        }

        // Get the keys from the all ids ex  airports::1
        List<String> keysToFetch = cachedIds.stream()
                .map(id -> (AIRPORT_PREFIX + id)).toList();

        // time to fetch the data from the redis for above list
        List<Object> cachedAirports = redisTemplate.opsForValue().multiGet(keysToFetch);

        // 5. The "Left Join" Filter: Filter out any nulls (Ghost IDs)
        List<AirportResponse> validAirports = cachedAirports.stream()
                .filter(Objects::nonNull) // Ignores any airports that were deleted but whose IDs were left behind
                .map(obj -> (AirportResponse) obj)
                .toList();

        // 6. Proactive Self-Healing (The Senior Touch)
        // If the number of valid airports doesn't match the number of IDs we asked for,
        // it means we found ghost IDs. Let's clean them up in a background thread!
        if (validAirports.size() != cachedIds.size()) {
            healGhostIdsAsync(cachedIds, validAirports);
        }

        return validAirports;
    }

    List<AirportResponse> buildAndCacheMasterList() {
        List<AirportResponse> airports = airportRepository.findAll().stream().map(AirportMapper::toResponse).toList();
        // Save int the cashe
        for (AirportResponse airport : airports) {
            // Append the list
            redisTemplate.opsForSet().add(ALL_AIRPORTS_KEY, airport.getId());

            // Add respective value in cashe
            redisTemplate.opsForValue().set(AIRPORT_PREFIX + airport.getId(), airport);
        }
        return airports;
    }

    private void healGhostIdsAsync(Set<Object> allIds, List<AirportResponse> validAirports) {
        CompletableFuture.runAsync(() -> {
            Set<Long> validIds = validAirports.stream()
                    .map(AirportResponse::getId)
                    .collect(Collectors.toSet());
           // Go through all the exising ids present in cashe if any of the id is missing then remove from cashe

            for (Object id : allIds) {
                if (!validIds.contains(id)) {
                    redisTemplate.opsForSet().remove(ALL_AIRPORTS_KEY, id)
                    ;
                }
            }
        });
    }

    @Override
    @CachePut(value = "airports", key = "#p0")
    public AirportResponse updateAirport(Long id, AirportRequest airportRequest) throws Exception {
        Airport airport = airportRepository.findById(id).orElseThrow(() -> new Exception("Airport does not exists with id: " + id));
        if (airportRequest.getIataCode() != null && !airport.getIataCode().equals(airportRequest.getIataCode()) && airportRepository.findByIataCode(airportRequest.getIataCode()).isPresent()) {
            throw new Exception("Airport with IATA code already exists");
        }
        AirportMapper.updateEntity(airportRequest, airport);
        return AirportMapper.toResponse(airportRepository.save(airport));
    }


    @Override
    @CacheEvict(value = {"airportsByCity","airports"}, key = "#p0", allEntries = true)
    public void deleteAirport(Long id) throws Exception {
        Airport airport = airportRepository.findById(id).orElseThrow(() -> new Exception("Airport does not exists with id: " + id));
        airportRepository.delete(airport);
        
        // Proactively remove the ID from the master list in Redis
        redisTemplate.opsForSet().remove(ALL_AIRPORTS_KEY, id);
    }

    @Override
    @Cacheable(value = "airportsByCity", key = "#p0")
    public List<AirportResponse> getAirportByCityId(Long cityId) {
        return airportRepository.findByCityId(cityId).stream().map(AirportMapper::toResponse).collect(Collectors.toList());
    }
}
