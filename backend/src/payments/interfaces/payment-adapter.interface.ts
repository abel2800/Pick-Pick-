export interface PaymentAdapter {
  createPayment(rideId: string, amount: number, metadata?: any): Promise<{
    paymentId: string;
    status: string;
    redirectUrl?: string;
  }>;

  verifyPayment(transactionId: string): Promise<{
    status: string;
    transactionId: string;
    amount?: number;
  }>;
}

export interface PaymentAdapterFactory {
  getAdapter(method: string): PaymentAdapter;
}
