import { IsString, IsOptional, IsIn } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  plate: string;

  @IsString()
  model: string;

  @IsString()
  color: string;

  @IsOptional()
  seats?: number;
}

export class UpdateDriverStatusDto {
  @IsIn(['ONLINE', 'OFFLINE', 'BUSY'])
  status: string;
}
