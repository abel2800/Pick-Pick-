import { Injectable } from '@nestjs/common';
import { PaymentAdapter } from '../interfaces/payment-adapter.interface';

@Injectable()
export class MockPaymentAdapter implements PaymentAdapter {
  async createPayment(rideId: string, amount: number, metadata?: any) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 95% success rate for demo
    const success = Math.random() > 0.05;

    return {
      paymentId: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: success ? 'SUCCESS' : 'FAILED',
      redirectUrl: success ? undefined : 'https://example.com/payment-failed',
    };
  }

  async verifyPayment(transactionId: string) {
    // Mock verification - in real implementation, check with payment provider
    return {
      status: 'SUCCESS',
      transactionId,
      amount: 150.0, // Mock amount
    };
  }
}
