import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { DriversService } from './drivers.service';
import { CreateVehicleDto, UpdateDriverStatusDto } from './dto/drivers.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('drivers')
@UseGuards(JwtAuthGuard)
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post(':id/vehicle')
  async createVehicle(
    @Param('id') driverId: string,
    @Body() createVehicleDto: CreateVehicleDto,
  ) {
    return this.driversService.createVehicle(driverId, createVehicleDto);
  }

  @Get(':id/vehicle')
  async getVehicle(@Param('id') driverId: string) {
    return this.driversService.getVehicle(driverId);
  }

  @Patch(':id/status')
  async updateDriverStatus(
    @Param('id') driverId: string,
    @Body() updateDriverStatusDto: UpdateDriverStatusDto,
  ) {
    return this.driversService.updateDriverStatus(driverId, updateDriverStatusDto);
  }

  @Get(':id/profile')
  async getDriverProfile(@Param('id') driverId: string) {
    return this.driversService.getDriverProfile(driverId);
  }

  @Get(':id/stats')
  async getDriverStats(@Param('id') driverId: string) {
    return this.driversService.getDriverStats(driverId);
  }

  @Get()
  async getAvailableDrivers() {
    return this.driversService.getAvailableDrivers();
  }
}
