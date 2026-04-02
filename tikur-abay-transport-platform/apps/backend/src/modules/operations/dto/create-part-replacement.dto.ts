import { IsDateString, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePartReplacementDto {
  @IsMongoId()
  vehicleId!: string;

  @IsString()
  @IsNotEmpty()
  partName!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsDateString()
  replacedAt!: string;

  @IsNumber()
  @Min(0)
  replacedKm!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  nextDueKm?: number;

  @IsOptional()
  @IsString()
  vendor?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
