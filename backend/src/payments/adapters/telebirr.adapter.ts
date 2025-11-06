import { Injectable } from '@nestjs/common';
import { PaymentAdapter } from '../interfaces/payment-adapter.interface';

@Injectable()
export class TelebirrPaymentAdapter implements PaymentAdapter {
  async createPayment(rideId: string, amount: number, metadata?: any) {
    // TODO: Implement Telebirr payment initiation
    // This would integrate with Telebirr's API to create a payment request

    const paymentId = `telebirr_${Date.now()}`;

    return {
      paymentId,
      status: 'PENDING',
      redirectUrl: `https://telebirr.et/payment/${paymentId}`, // Telebirr payment URL
    };
  }

  async verifyPayment(transactionId: string) {
    // TODO: Implement Telebirr payment verification
    // This would call Telebirr's API to verify the payment status

    return {
      status: 'SUCCESS',
      transactionId,
      amount: 150.0,
    };
  }
}
