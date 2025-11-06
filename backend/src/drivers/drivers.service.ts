import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVehicleDto, UpdateDriverStatusDto } from './dto/drivers.dto';

@Injectable()
export class DriversService {
  constructor(private prisma: PrismaService) {}

  async createVehicle(driverId: string, createVehicleDto: CreateVehicleDto) {
    // Check if driver exists and is a driver
    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
    });

    if (!driver || !driver.isDriver) {
      throw new BadRequestException('Driver not found or not authorized');
    }

    // Check if driver already has a vehicle
    const existingVehicle = await this.prisma.vehicle.findUnique({
      where: { driverId },
    });

    if (existingVehicle) {
      throw new BadRequestException('Driver already has a vehicle registered');
    }

    // Create vehicle
    const vehicle = await this.prisma.vehicle.create({
      data: {
        driverId,
        ...createVehicleDto,
        seats: createVehicleDto.seats || 4,
      },
    });

    return vehicle;
  }

  async getVehicle(driverId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { driverId },
    });

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    return vehicle;
  }

  async updateDriverStatus(driverId: string, updateDriverStatusDto: UpdateDriverStatusDto) {
    // Check if driver exists and is a driver
    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
    });

    if (!driver || !driver.isDriver) {
      throw new BadRequestException('Driver not found or not authorized');
    }

    // Update driver status
    const updatedDriver = await this.prisma.user.update({
      where: { id: driverId },
      data: {
        driverStatus: updateDriverStatusDto.status,
      },
    });

    return {
      id: updatedDriver.id,
      status: updatedDriver.driverStatus,
    };
  }

  async getDriverProfile(driverId: string) {
    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
      include: {
        profile: true,
        vehicle: true,
      },
    });

    if (!driver || !driver.isDriver) {
      throw new NotFoundException('Driver not found');
    }

    return driver;
  }

  async getDriverStats(driverId: string) {
    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
    });

    if (!driver || !driver.isDriver) {
      throw new BadRequestException('Driver not found or not authorized');
    }

    // Get ride statistics
    const rideStats = await this.prisma.ride.aggregate({
      where: {
        driverId,
        status: 'COMPLETED',
      },
      _count: {
        id: true,
      },
      _sum: {
        fare: true,
      },
      _avg: {
        distanceKm: true,
      },
    });

    // Get rating from profile
    const profile = await this.prisma.profile.findUnique({
      where: { userId: driverId },
    });

    return {
      totalRides: rideStats._count.id,
      totalEarnings: rideStats._sum.fare || 0,
      averageDistance: Math.round((rideStats._avg.distanceKm || 0) * 100) / 100,
      rating: profile?.rating || 5.0,
      status: driver.driverStatus,
    };
  }

  async getAvailableDrivers() {
    return this.prisma.user.findMany({
      where: {
        isDriver: true,
        driverStatus: 'ONLINE',
      },
      include: {
        profile: true,
        vehicle: true,
      },
    });
  }
}
