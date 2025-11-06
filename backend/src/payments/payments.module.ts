import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { PaymentAdapterFactoryImpl } from './payment-adapter.factory';
import { PrismaModule } from '../prisma/prisma.module';
import { MockPaymentAdapter } from './adapters/mock.adapter';
import { TelebirrPaymentAdapter } from './adapters/telebirr.adapter';
import { CbePaymentAdapter } from './adapters/cbe.adapter';

@Module({
  imports: [PrismaModule],
  providers: [
    PaymentsService,
    PaymentAdapterFactoryImpl,
    MockPaymentAdapter,
    TelebirrPaymentAdapter,
    CbePaymentAdapter,
  ],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
