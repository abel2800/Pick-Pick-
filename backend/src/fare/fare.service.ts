import { Injectable } from '@nestjs/common';

@Injectable()
export class FareService {
  // Base fare configuration - in production, these would be configurable
  private readonly BASE_FARE = 50; // Ethiopian Birr
  private readonly PER_KM_RATE = 25; // Ethiopian Birr per km
  private readonly PER_MIN_RATE = 5; // Ethiopian Birr per minute
  private readonly MINIMUM_FARE = 75; // Ethiopian Birr

  calculateFare(distanceKm: number, durationSec: number): number {
    // Calculate time component (convert seconds to minutes)
    const durationMin = Math.ceil(durationSec / 60);
    const timeFare = durationMin * this.PER_MIN_RATE;

    // Calculate distance component
    const distanceFare = distanceKm * this.PER_KM_RATE;

    // Calculate total fare
    const totalFare = this.BASE_FARE + timeFare + distanceFare;

    // Apply minimum fare
    return Math.max(totalFare, this.MINIMUM_FARE);
  }

  calculateSurgeMultiplier(demand: number, supply: number): number {
    // Simple surge pricing based on demand/supply ratio
    // In production, this would be more sophisticated
    const ratio = demand / Math.max(supply, 1);

    if (ratio <= 1) return 1.0; // No surge
    if (ratio <= 1.5) return 1.2; // Low surge
    if (ratio <= 2) return 1.5; // Medium surge
    return 2.0; // High surge
  }

  applySurgeToFare(baseFare: number, surgeMultiplier: number): number {
    return Math.round(baseFare * surgeMultiplier);
  }
}
