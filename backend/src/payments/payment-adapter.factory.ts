import { Injectable } from '@nestjs/common';
import { PaymentAdapter, PaymentAdapterFactory } from './interfaces/payment-adapter.interface';
import { MockPaymentAdapter } from './adapters/mock.adapter';
import { TelebirrPaymentAdapter } from './adapters/telebirr.adapter';
import { CbePaymentAdapter } from './adapters/cbe.adapter';

@Injectable()
export class PaymentAdapterFactoryImpl implements PaymentAdapterFactory {
  constructor(
    private mockAdapter: MockPaymentAdapter,
    private telebirrAdapter: TelebirrPaymentAdapter,
    private cbeAdapter: CbePaymentAdapter,
  ) {}

  getAdapter(method: string): PaymentAdapter {
    switch (method) {
      case 'MOCK':
        return this.mockAdapter;
      case 'TELEBIRR':
        return this.telebirrAdapter;
      case 'CBE':
        return this.cbeAdapter;
      case 'CASH':
        // For cash payments, we don't need an adapter as payment happens offline
        return this.mockAdapter; // Using mock as placeholder
      default:
        return this.mockAdapter;
    }
  }
}
