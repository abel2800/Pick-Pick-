import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleMapsService } from '../google-maps/google-maps.service';
import { FareService } from '../fare/fare.service';
import { CreateRideDto, RideActionDto } from './dto/rides.dto';

@Injectable()
export class RidesService {
  constructor(
    private prisma: PrismaService,
    private googleMapsService: GoogleMapsService,
    private fareService: FareService,
  ) {}

  async createRide(riderId: string, createRideDto: CreateRideDto) {
    const { pickupLocation, destination, rideType = 'standard' } = createRideDto;

    // Handle destination - can be string or object
    let destLat = 0;
    let destLng = 0;
    let destAddr = '';

    if (typeof destination === 'string') {
      destAddr = destination;
      // In production, geocode the address using Google Maps API
      // For now, use default coordinates
      destLat = 9.0054; // Default to Addis Ababa center
      destLng = 38.7636;
    } else {
      destLat = destination.lat || 0;
      destLng = destination.lng || 0;
      destAddr = destination.address || '';
    }

    // For now, use mock distance and duration (in production, use Google Maps)
    const distanceKm = 5; // Mock distance
    const durationSec = 600; // Mock duration (10 minutes)

    // Calculate fare based on ride type
    const baseFare = this.fareService.calculateFare(distanceKm, durationSec);
    const fare = this.calculateFareByType(baseFare, rideType);

    // Create the ride
    const ride = await this.prisma.ride.create({
      data: {
        riderId,
        originLat: pickupLocation.lat,
        originLng: pickupLocation.lng,
        originAddr: pickupLocation.address || 'Current Location',
        destLat,
        destLng,
        destAddr: destAddr || 'Destination',
        distanceKm,
        durationSec,
        fare,
        status: 'REQUESTED',
      },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
      },
    });

    // TODO: Emit ride request event to nearby drivers via Socket.IO

    return ride;
  }

  private calculateFareByType(baseFare: number, rideType: string): number {
    switch (rideType) {
      case 'executive':
        return baseFare * 1.5;
      case 'motorcycle':
        return baseFare * 0.7;
      default:
        return baseFare;
    }
  }

  async getRide(rideId: string, userId: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
        driver: {
          include: {
            profile: true,
            vehicle: true,
          },
        },
        payment: true,
      },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    // Check if user is rider or driver of this ride
    if (ride.riderId !== userId && ride.driverId !== userId) {
      throw new BadRequestException('Access denied');
    }

    return ride;
  }

  async getUserRides(userId: string, isDriver: boolean = false) {
    const rides = await this.prisma.ride.findMany({
      where: isDriver
        ? { driverId: userId }
        : { riderId: userId },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
        driver: {
          include: {
            profile: true,
            vehicle: true,
          },
        },
        payment: true,
      },
        orderBy: {
          requestedAt: 'desc',
        },
    });

    return rides;
  }

  async acceptRide(driverId: string, rideActionDto: RideActionDto) {
    const { rideId } = rideActionDto;

    // Find the ride
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status !== 'REQUESTED') {
      throw new BadRequestException('Ride is no longer available');
    }

    // Check if driver is available
    const driver = await this.prisma.user.findUnique({
      where: { id: driverId },
      include: { vehicle: true },
    });

    if (!driver || !driver.isDriver) {
      throw new BadRequestException('Driver not found or not authorized');
    }

    // Update ride status
    const updatedRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        driverId,
        status: 'ACCEPTED',
        acceptedAt: new Date(),
      },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
        driver: {
          include: {
            profile: true,
            vehicle: true,
          },
        },
      },
    });

    // TODO: Emit ride accepted event via Socket.IO

    return updatedRide;
  }

  async startRide(driverId: string, rideActionDto: RideActionDto) {
    const { rideId } = rideActionDto;

    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride || ride.driverId !== driverId) {
      throw new BadRequestException('Ride not found or access denied');
    }

    if (ride.status !== 'ACCEPTED') {
      throw new BadRequestException('Ride cannot be started');
    }

    const updatedRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'ONGOING',
        startedAt: new Date(),
      },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
        driver: {
          include: {
            profile: true,
            vehicle: true,
          },
        },
      },
    });

    // TODO: Emit ride started event via Socket.IO

    return updatedRide;
  }

  async completeRide(driverId: string, rideActionDto: RideActionDto) {
    const { rideId } = rideActionDto;

    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride || ride.driverId !== driverId) {
      throw new BadRequestException('Ride not found or access denied');
    }

    if (ride.status !== 'ONGOING') {
      throw new BadRequestException('Ride cannot be completed');
    }

    // Start transaction to update ride and create payment
    const result = await this.prisma.$transaction(async (prisma) => {
      const completedRide = await prisma.ride.update({
        where: { id: rideId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
        include: {
          rider: {
            include: {
              profile: true,
            },
          },
          driver: {
            include: {
              profile: true,
              vehicle: true,
            },
          },
        },
      });

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          rideId,
          amount: ride.fare || 0,
          method: 'MOCK', // Default to mock payment
          status: 'SUCCESS',
        },
      });

      return { ride: completedRide, payment };
    });

    // TODO: Emit ride completed event via Socket.IO
    // TODO: Process payment with selected payment method

    return result;
  }

  async cancelRide(userId: string, rideActionDto: RideActionDto) {
    const { rideId } = rideActionDto;

    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.riderId !== userId && ride.driverId !== userId) {
      throw new BadRequestException('Access denied');
    }

    if (ride.status === 'COMPLETED') {
      throw new BadRequestException('Cannot cancel completed ride');
    }

    const updatedRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
        driver: {
          include: {
            profile: true,
            vehicle: true,
          },
        },
      },
    });

    // TODO: Emit ride cancelled event via Socket.IO

    return updatedRide;
  }

  // Method to find nearby drivers for ride matching
  async findNearbyDrivers(lat: number, lng: number, radiusKm: number = 10) {
    // This is a simplified version - in production, you'd use proper geospatial queries
    // For now, we'll return all available drivers
    const availableDrivers = await this.prisma.user.findMany({
      where: {
        isDriver: true,
        driverStatus: 'ONLINE',
      },
      include: {
        profile: true,
        vehicle: true,
      },
    });

    return availableDrivers;
  }

  // Method to get nearby ride requests for drivers
  async getNearbyRides(lat: number, lng: number, radiusKm: number = 2) {
    // Get all requested rides
    const requestedRides = await this.prisma.ride.findMany({
      where: {
        status: 'REQUESTED',
      },
      include: {
        rider: {
          include: {
            profile: true,
          },
        },
      },
    });

    // Filter rides within radius (simplified distance calculation)
    const nearbyRides = requestedRides.filter(ride => {
      const distance = this.calculateDistance(
        lat, lng,
        ride.originLat, ride.originLng
      );
      return distance <= radiusKm;
    });

    // Add distance to each ride
    return nearbyRides.map(ride => ({
      ...ride,
      distance: this.calculateDistance(
        lat, lng,
        ride.originLat, ride.originLng
      )
    }));
  }

  // Helper method to calculate distance between two points
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
}
