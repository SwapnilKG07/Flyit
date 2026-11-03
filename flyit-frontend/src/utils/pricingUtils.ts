import type { FlightInstanceResponse } from '../types';

export interface CalculatedPricing {
    economyPrice: number;
    businessPrice: number;
    firstClassPrice: number;
    baseEconomyPrice: number;
    baseBusinessPrice: number;
    baseFirstClassPrice: number;
    isSurgeActive: boolean;
    surgeReason: string | null;
    multiplier: number;
}

/**
 * Derives real-time surged pricing for a flight instance.
 * Checks whether the backend already attached dynamic prices, or calculates
 * surge using the identical business logic (>80% occupancy surge + <3 days departure urgency surge).
 */
export function getFlightPricing(flight: Partial<FlightInstanceResponse> | null | undefined): CalculatedPricing {
    const baseEconomy = flight?.economyPrice ?? 0;
    const baseBusiness = flight?.businessPrice ?? 0;
    const baseFirstClass = flight?.firstClassPrice ?? 0;

    // 1. If backend already computed dynamic pricing, use it directly
    if (flight?.dynamicEconomyPrice !== undefined && flight?.dynamicEconomyPrice !== null) {
        return {
            economyPrice: flight.dynamicEconomyPrice,
            businessPrice: flight.dynamicBusinessPrice ?? baseBusiness,
            firstClassPrice: flight.dynamicFirstClassPrice ?? baseFirstClass,
            baseEconomyPrice: baseEconomy,
            baseBusinessPrice: baseBusiness,
            baseFirstClassPrice: baseFirstClass,
            isSurgeActive: Boolean(flight.isSurgeActive),
            surgeReason: flight.surgeReason ?? null,
            multiplier: baseEconomy > 0 ? (flight.dynamicEconomyPrice / baseEconomy) : 1
        };
    }

    // 2. Client-side evaluation (100% matched to PricingCalculator & PricingServiceImpl)
    let multiplier = 1.0;
    const reasons: string[] = [];

    // Occupancy Factor: > 80% occupancy
    const total = flight?.totalSeats ?? 0;
    const available = flight?.availableSeats ?? 0;
    if (total > 0 && available !== undefined) {
        const booked = Math.max(0, total - available);
        const occupancyRate = booked / total;
        if (occupancyRate > 0.80) {
            multiplier *= 1.5;
            reasons.push('High Demand (80%+ full)');
        }
    }

    // Urgency Factor: < 3 days to departure
    if (flight?.departureDateTime) {
        const departureTime = new Date(flight.departureDateTime).getTime();
        const now = Date.now();
        const diffDays = (departureTime - now) / (1000 * 60 * 60 * 24);
        if (diffDays >= 0 && diffDays < 3) {
            multiplier *= 1.3;
            reasons.push('Last-Minute Surge');
        }
    }

    const roundPrice = (val: number) => Math.round(val * 100) / 100;
    const isSurge = multiplier > 1.0;

    return {
        economyPrice: roundPrice(baseEconomy * multiplier),
        businessPrice: roundPrice(baseBusiness * multiplier),
        firstClassPrice: roundPrice(baseFirstClass * multiplier),
        baseEconomyPrice: baseEconomy,
        baseBusinessPrice: baseBusiness,
        baseFirstClassPrice: baseFirstClass,
        isSurgeActive: isSurge,
        surgeReason: isSurge ? reasons.join(' • ') : null,
        multiplier
    };
}
