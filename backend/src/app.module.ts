import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DriversModule } from './drivers/drivers.module';
import { RidesModule } from './rides/rides.module';
import { PaymentsModule } from './payments/payments.module';
import { AdminModule } from './admin/admin.module';
import { SocketModule } from './socket/socket.module';
import { GoogleMapsModule } from './google-maps/google-maps.module';
import { FareModule } from './fare/fare.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    DriversModule,
    RidesModule,
    PaymentsModule,
    AdminModule,
    SocketModule,
    GoogleMapsModule,
    FareModule,
    HealthModule,
  ],
})
export class AppModule {}
