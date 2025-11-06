import { Injectable } from '@nestjs/common';
import { PaymentAdapter } from '../interfaces/payment-adapter.interface';

@Injectable()
export class CbePaymentAdapter implements PaymentAdapter {
  async createPayment(rideId: string, amount: number, metadata?: any) {
    // TODO: Implement CBE (Commercial Bank of Ethiopia) payment initiation
    // This would integrate with CBE's payment gateway API

    const paymentId = `cbe_${Date.now()}`;

    return {
      paymentId,
      status: 'PENDING',
      redirectUrl: `https://cbe.com.et/payment/${paymentId}`, // CBE payment URL
    };
  }

  async verifyPayment(transactionId: string) {
    // TODO: Implement CBE payment verification
    // This would call CBE's API to verify the payment status

    return {
      status: 'SUCCESS',
      transactionId,
      amount: 150.0,
    };
  }
}
