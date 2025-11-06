import { Module } from '@nestjs/common';
import { RidesService } from './rides.service';
import { RidesController } from './rides.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { GoogleMapsModule } from '../google-maps/google-maps.module';
import { FareModule } from '../fare/fare.module';

@Module({
  imports: [PrismaModule, GoogleMapsModule, FareModule],
  providers: [RidesService],
  controllers: [RidesController],
  exports: [RidesService],
})
export class RidesModule {}
