import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentAdapterFactoryImpl } from './payment-adapter.factory';
import { CreatePaymentDto, ProcessPaymentDto } from './dto/payments.dto';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private paymentAdapterFactory: PaymentAdapterFactoryImpl,
  ) {}

  async createPayment(createPaymentDto: CreatePaymentDto) {
    const { rideId, amount, method } = createPaymentDto;

    // Verify ride exists and is completed
    const ride = await this.prisma.ride.findUnique({
      where: { id: rideId },
      include: { payment: true },
    });

    if (!ride) {
      throw new NotFoundException('Ride not found');
    }

    if (ride.payment) {
      throw new BadRequestException('Payment already exists for this ride');
    }

    if (ride.status !== 'COMPLETED') {
      throw new BadRequestException('Can only create payment for completed rides');
    }

    // Get the appropriate payment adapter
    const adapter = this.paymentAdapterFactory.getAdapter(method);

    try {
      // Create payment in database first with PENDING status
      const payment = await this.prisma.payment.create({
        data: {
          rideId,
          amount,
          method,
          status: 'PENDING',
        },
      });

      // Process payment with adapter
      const paymentResult = await adapter.createPayment(rideId, amount, {
        rideId,
        method,
        timestamp: new Date().toISOString(),
      });

      // Update payment status based on adapter result
      const updatedPayment = await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: paymentResult.status,
          transactionId: paymentResult.paymentId,
        },
        include: { ride: true },
      });

      return {
        payment: updatedPayment,
        redirectUrl: paymentResult.redirectUrl,
      };
    } catch (error) {
      // If payment processing fails, update status to FAILED
      await this.prisma.payment.update({
        where: { rideId },
        data: { status: 'FAILED' },
      });

      throw new BadRequestException('Payment processing failed');
    }
  }

  async processPayment(processPaymentDto: ProcessPaymentDto) {
    const { paymentId } = processPaymentDto;

    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { ride: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status !== 'PENDING') {
      throw new BadRequestException('Payment is not in pending status');
    }

    // Get the appropriate payment adapter
    const adapter = this.paymentAdapterFactory.getAdapter(payment.method);

    try {
      // Verify payment with adapter
      const verificationResult = await adapter.verifyPayment(payment.transactionId || '');

      // Update payment status
      const updatedPayment = await this.prisma.payment.update({
        where: { id: paymentId },
        data: {
          status: verificationResult.status,
        },
        include: { ride: true },
      });

      return updatedPayment;
    } catch (error) {
      // If verification fails, update status to FAILED
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'FAILED' },
      });

      throw new BadRequestException('Payment verification failed');
    }
  }

  async getPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { ride: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async getRidePayments(rideId: string) {
    return this.prisma.payment.findMany({
      where: { rideId },
      include: { ride: true },
    });
  }
}
