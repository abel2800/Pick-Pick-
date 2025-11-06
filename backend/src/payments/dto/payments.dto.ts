import { IsString, IsNumber, IsIn } from 'class-validator';

export class CreatePaymentDto {
  @IsString()
  rideId: string;

  @IsNumber()
  amount: number;

  @IsIn(['TELEBIRR', 'CBE', 'CASH', 'MOCK'])
  method: string;
}

export class ProcessPaymentDto {
  @IsString()
  paymentId: string;
}
