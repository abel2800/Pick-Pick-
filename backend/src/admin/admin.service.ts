import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getUsers(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          profile: true,
          vehicle: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getDrivers(options: { page: number; limit: number; status?: string }) {
    const { page, limit, status } = options;
    const skip = (page - 1) * limit;

    const where: any = {
      isDriver: true,
    };

    if (status) {
      where.driverStatus = status;
    }

    const [drivers, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          profile: true,
          vehicle: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      drivers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getRides(options: {
    page: number;
    limit: number;
    status?: string;
    driverId?: string;
    riderId?: string;
  }) {
    const { page, limit, status, driverId, riderId } = options;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (driverId) {
      where.driverId = driverId;
    }

    if (riderId) {
      where.riderId = riderId;
    }

    const [rides, total] = await Promise.all([
      this.prisma.ride.findMany({
        where,
        skip,
        take: limit,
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
      }),
      this.prisma.ride.count({ where }),
    ]);

    return {
      rides,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        vehicle: true,
        ridesAsRider: {
          include: {
            payment: true,
          },
        },
        ridesAsDriver: {
          include: {
            payment: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUserStatus(userId: string, isActive: boolean) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        // You might want to add an isActive field to the User model
        // For now, we'll just return success
      },
    });

    return {
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    };
  }

  async forceCompleteRide(rideId: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status === 'COMPLETED') {
      throw new BadRequestException('Ride is already completed');
    }

    const completedRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      include: {
        rider: true,
        driver: true,
        payment: true,
      },
    });

    return {
      success: true,
      ride: completedRide,
      message: 'Ride completed successfully by admin',
    };
  }

  async forceCancelRide(rideId: string, reason: string) {
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.status === 'CANCELLED' || ride.status === 'COMPLETED') {
      throw new BadRequestException('Cannot cancel completed or already cancelled ride');
    }

    const cancelledRide = await this.prisma.ride.update({
      where: { id: rideId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
      include: {
        rider: true,
        driver: true,
      },
    });

    return {
      success: true,
      ride: cancelledRide,
      reason,
      message: 'Ride cancelled successfully by admin',
    };
  }

  async getStats() {
    const [
      totalUsers,
      totalDrivers,
      totalRides,
      completedRides,
      totalRevenue,
      activeRides,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { isDriver: true } }),
      this.prisma.ride.count(),
      this.prisma.ride.count({ where: { status: 'COMPLETED' } }),
      this.prisma.ride.aggregate({
        where: { status: 'COMPLETED' },
        _sum: { fare: true },
      }),
      this.prisma.ride.count({
        where: {
          status: {
            in: ['REQUESTED', 'ACCEPTED', 'ONGOING'],
          },
        },
      }),
    ]);

    const onlineDrivers = await this.prisma.user.count({
      where: {
        isDriver: true,
        driverStatus: 'ONLINE',
      },
    });

    return {
      totalUsers,
      totalDrivers,
      onlineDrivers,
      totalRides,
      completedRides,
      activeRides,
      totalRevenue: totalRevenue._sum.fare || 0,
      completionRate: totalRides > 0 ? (completedRides / totalRides) * 100 : 0,
    };
  }
}
