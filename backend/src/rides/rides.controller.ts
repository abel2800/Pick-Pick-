import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { RidesService } from './rides.service';
import { CreateRideDto, RideActionDto } from './dto/rides.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('rides')
@UseGuards(JwtAuthGuard)
export class RidesController {
  constructor(private readonly ridesService: RidesService) {}

  @Post()
  async createRide(@Request() req, @Body() createRideDto: CreateRideDto) {
    return this.ridesService.createRide(req.user.id, createRideDto);
  }

  @Get(':id')
  async getRide(@Request() req, @Param('id') rideId: string) {
    return this.ridesService.getRide(rideId, req.user.id);
  }

  @Get()
  async getUserRides(@Request() req, @Query('asDriver') asDriver?: string) {
    return this.ridesService.getUserRides(
      req.user.id,
      asDriver === 'true' && req.user.isDriver
    );
  }

  @Get('nearby')
  async getNearbyRides(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius?: string
  ) {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    const radiusKm = radius ? parseFloat(radius) : 2; // Default 2km radius

    if (isNaN(latitude) || isNaN(longitude)) {
      throw new BadRequestException('Invalid latitude or longitude');
    }

    return this.ridesService.getNearbyRides(latitude, longitude, radiusKm);
  }

  @Post(':id/accept')
  async acceptRide(@Request() req, @Param('id') rideId: string) {
    if (!req.user.isDriver) {
      throw new BadRequestException('Only drivers can accept rides');
    }

    const rideActionDto: RideActionDto = { rideId };
    return this.ridesService.acceptRide(req.user.id, rideActionDto);
  }

  @Post(':id/start')
  async startRide(@Request() req, @Param('id') rideId: string) {
    if (!req.user.isDriver) {
      throw new BadRequestException('Only drivers can start rides');
    }

    const rideActionDto: RideActionDto = { rideId };
    return this.ridesService.startRide(req.user.id, rideActionDto);
  }

  @Post(':id/complete')
  async completeRide(@Request() req, @Param('id') rideId: string) {
    if (!req.user.isDriver) {
      throw new BadRequestException('Only drivers can complete rides');
    }

    const rideActionDto: RideActionDto = { rideId };
    return this.ridesService.completeRide(req.user.id, rideActionDto);
  }

  @Post(':id/cancel')
  async cancelRide(@Request() req, @Param('id') rideId: string) {
    const rideActionDto: RideActionDto = { rideId };
    return this.ridesService.cancelRide(req.user.id, rideActionDto);
  }
}
