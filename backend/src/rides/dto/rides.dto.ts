import { IsString, IsNumber, IsOptional, IsEnum, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRideDto {
  @IsObject()
  @Type(() => Object)
  pickupLocation: {
    lat: number;
    lng: number;
    address?: string;
  };

  // Destination can be either a string (address) or an object with lat/lng/address
  destination: {
    lat?: number;
    lng?: number;
    address?: string;
  } | string;

  @IsOptional()
  @IsString()
  rideType?: string;
}

export class RideActionDto {
  @IsString()
  rideId: string;
}

export class LocationUpdateDto {
  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsOptional()
  @IsNumber()
  heading?: number;

  @IsOptional()
  @IsNumber()
  speed?: number;
}
