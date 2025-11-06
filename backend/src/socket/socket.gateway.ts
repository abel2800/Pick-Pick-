import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/',
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        client.disconnect();
        return;
      }

      // Attach user info to socket
      client.userId = user.id;
      client.user = user;

      // Join user-specific room
      await client.join(`user:${user.id}`);

      // If driver, join driver room and update status
      if (user.isDriver) {
        await client.join(`driver:${user.id}`);
        await this.prisma.user.update({
          where: { id: user.id },
          data: { driverStatus: 'ONLINE' },
        });
      }

      console.log(`User ${user.id} connected to socket`);
    } catch (error) {
      console.error('Socket connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId && client.user?.isDriver) {
      // Update driver status to offline
      await this.prisma.user.update({
        where: { id: client.userId },
        data: { driverStatus: 'OFFLINE' },
      });
    }

    console.log(`User ${client.userId} disconnected from socket`);
  }

  @SubscribeMessage('driver:location')
  async handleDriverLocation(
    @MessageBody() data: { lat: number; lng: number; heading?: number; speed?: number },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.user?.isDriver) {
      return;
    }

    // Broadcast location update to relevant rooms
    // In production, you might want to use Redis adapter for scaling
    client.to(`driver:${client.userId}`).emit('driver:location:update', {
      driverId: client.userId,
      location: data,
      timestamp: new Date(),
    });

    // You could also broadcast to nearby riders if implementing advanced features
  }

  @SubscribeMessage('ride:request')
  async handleRideRequest(
    @MessageBody() rideData: any,
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) {
      return;
    }

    // Find nearby drivers (simplified - in production use proper geospatial queries)
    const nearbyDrivers = await this.prisma.user.findMany({
      where: {
        isDriver: true,
        driverStatus: 'ONLINE',
      },
      take: 10, // Limit to 10 nearby drivers
    });

    // Emit ride request to nearby drivers
    for (const driver of nearbyDrivers) {
      client.to(`driver:${driver.id}`).emit('ride:request', {
        rideId: rideData.rideId,
        riderId: client.userId,
        origin: rideData.origin,
        destination: rideData.destination,
        fare: rideData.fare,
      });
    }
  }

  @SubscribeMessage('ride:accept')
  async handleRideAccept(
    @MessageBody() data: { rideId: string; driverId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    // Notify rider that ride was accepted
    client.to(`user:${data.rideId}`).emit('ride:accepted', {
      rideId: data.rideId,
      driverId: data.driverId,
    });

    // Join ride room for both rider and driver
    await client.join(`ride:${data.rideId}`);
  }

  @SubscribeMessage('ride:start')
  async handleRideStart(
    @MessageBody() data: { rideId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    // Notify rider that ride started
    client.to(`ride:${data.rideId}`).emit('ride:started', {
      rideId: data.rideId,
      timestamp: new Date(),
    });
  }

  @SubscribeMessage('ride:complete')
  async handleRideComplete(
    @MessageBody() data: { rideId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    // Notify rider that ride completed
    client.to(`ride:${data.rideId}`).emit('ride:completed', {
      rideId: data.rideId,
      timestamp: new Date(),
    });

    // Leave ride room
    await client.leave(`ride:${data.rideId}`);
  }

  @SubscribeMessage('ride:cancel')
  async handleRideCancel(
    @MessageBody() data: { rideId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    // Notify relevant parties that ride was cancelled
    client.to(`ride:${data.rideId}`).emit('ride:cancelled', {
      rideId: data.rideId,
      timestamp: new Date(),
    });

    // Leave ride room
    await client.leave(`ride:${data.rideId}`);
  }

  // Method to emit events to specific rooms (useful for server-initiated events)
  async emitToRoom(room: string, event: string, data: any) {
    // This would need to be implemented with proper Socket.IO server instance
    // For now, it's a placeholder for future implementation
  }

  async emitToUser(userId: string, event: string, data: any) {
    // This would need to be implemented with proper Socket.IO server instance
    // For now, it's a placeholder for future implementation
  }
}
