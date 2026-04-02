import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  Branch,
  BranchSchema,
  Driver,
  DriverSchema,
  FuelLog,
  FuelLogSchema,
  PartReplacement,
  PartReplacementSchema,
  RentalPartner,
  RentalPartnerSchema,
  RentalPartnerTrip,
  RentalPartnerTripSchema,
  Vehicle,
  VehicleSchema,
  VehicleServiceHistory,
  VehicleServiceHistorySchema,
} from '../../common/schemas/platform.schemas';
import { OperationsController } from './operations.controller';
import { OperationsService } from './operations.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Vehicle.name, schema: VehicleSchema },
      { name: Branch.name, schema: BranchSchema },
      { name: Driver.name, schema: DriverSchema },
      { name: FuelLog.name, schema: FuelLogSchema },
      { name: VehicleServiceHistory.name, schema: VehicleServiceHistorySchema },
      { name: PartReplacement.name, schema: PartReplacementSchema },
      { name: RentalPartner.name, schema: RentalPartnerSchema },
      { name: RentalPartnerTrip.name, schema: RentalPartnerTripSchema },
    ]),
  ],
  controllers: [OperationsController],
  providers: [OperationsService],
  exports: [OperationsService],
})
export class OperationsModule {}
