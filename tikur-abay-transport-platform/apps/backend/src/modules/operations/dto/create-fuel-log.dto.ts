import { IsDateString, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateFuelLogDto {
  @IsMongoId()
  vehicleId!: string;

  @IsOptional()
  @IsMongoId()
  driverId?: string;

  @IsDateString()
  filledAt!: string;

  @IsString()
  @IsNotEmpty()
  station!: string;

  @IsNumber()
  @Min(0)
  liters!: number;

  @IsNumber()
  @Min(0)
  cost!: number;

  @IsNumber()
  @Min(0)
  odometerKm!: number;

  @IsOptional()
  @IsString()
  receiptNumber?: string;
}
