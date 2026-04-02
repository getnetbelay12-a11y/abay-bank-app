import { IsDateString, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateVehicleServiceHistoryDto {
  @IsMongoId()
  vehicleId!: string;

  @IsString()
  @IsNotEmpty()
  serviceType!: string;

  @IsDateString()
  servicedAt!: string;

  @IsNumber()
  @Min(0)
  serviceKm!: number;

  @IsNumber()
  @Min(0)
  nextServiceDueKm!: number;

  @IsOptional()
  @IsDateString()
  nextServiceDueDate?: string;

  @IsOptional()
  @IsString()
  vendor?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
