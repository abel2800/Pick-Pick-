import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { FareService } from './fare.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

export class CalculateFareDto {
  pickupLocation: {
    lat: number;
    lng: number;
  };
  destination: string;
  rideType?: string;
}

@Controller('fare')
@UseGuards(JwtAuthGuard)
export class FareController {
  constructor(private readonly fareService: FareService) {}

  @Post('calculate')
  async calculateFare(@Body() calculateFareDto: CalculateFareDto) {
    const { pickupLocation, destination, rideType = 'standard' } = calculateFareDto;

    // For now, use mock distance and duration
    const distanceKm = 5; // Mock distance
    const durationSec = 600; // Mock duration (10 minutes)

    // Calculate base fare
    const baseFare = this.fareService.calculateFare(distanceKm, durationSec);

    // Apply ride type multiplier
    let fare = baseFare;
    switch (rideType) {
      case 'executive':
        fare = baseFare * 1.5;
        break;
      case 'motorcycle':
        fare = baseFare * 0.7;
        break;
      default:
        fare = baseFare;
    }

    return {
      fare: Math.round(fare),
      baseFare: Math.round(baseFare),
      distanceKm,
      durationMin: Math.ceil(durationSec / 60),
      rideType
    };
  }
}
