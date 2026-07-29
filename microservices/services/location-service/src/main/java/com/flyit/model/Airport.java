package com.flyit.model;


import com.fasterxml.jackson.annotation.JsonIgnore;
import com.flyit.embeddable.Address;
import com.flyit.embeddable.GeoCode;
import jakarta.persistence.*;
import lombok.*;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Builder
public class Airport {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @Column(unique = true,nullable = false,length = 3)
    private String iataCode;

    @Column(nullable = false)
    private String name;


    @Embedded
    private Address address;

    @Embedded
    private GeoCode geoCode;

    @Column(name = "time_zone_id",length = 50)
    private String timeZone;

    @ManyToOne
    @JsonIgnore
    private City city;

    @JsonIgnore
    @Transient
    public String getDetailedName(){
        if(city!=null && city.getCityCode()!=null){
            return  name.toUpperCase() + "/"+city.getCityCode();
        }
        return  name.toUpperCase();
    }
}
