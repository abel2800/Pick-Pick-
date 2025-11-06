import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async getUsers(@Query() query: any) {
    const { page = 1, limit = 10, search } = query;
    return this.adminService.getUsers({
      page: Number(page),
      limit: Number(limit),
      search,
    });
  }

  @Get('drivers')
  async getDrivers(@Query() query: any) {
    const { page = 1, limit = 10, status } = query;
    return this.adminService.getDrivers({
      page: Number(page),
      limit: Number(limit),
      status,
    });
  }

  @Get('rides')
  async getRides(@Query() query: any) {
    const { page = 1, limit = 10, status, driverId, riderId } = query;
    return this.adminService.getRides({
      page: Number(page),
      limit: Number(limit),
      status,
      driverId,
      riderId,
    });
  }

  @Get('stats')
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('users/:id')
  async getUser(@Param('id') userId: string) {
    return this.adminService.getUser(userId);
  }

  @Patch('users/:id/status')
  async updateUserStatus(@Param('id') userId: string, @Body() body: { isActive: boolean }) {
    return this.adminService.updateUserStatus(userId, body.isActive);
  }

  @Patch('rides/:id/complete')
  async forceCompleteRide(@Param('id') rideId: string) {
    return this.adminService.forceCompleteRide(rideId);
  }

  @Post('rides/:id/cancel')
  async forceCancelRide(@Param('id') rideId: string, @Body() body: { reason: string }) {
    return this.adminService.forceCancelRide(rideId, body.reason);
  }
}
