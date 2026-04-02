import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import { Branch, Driver, FuelLog, PartReplacement, RentalPartner, RentalPartnerTrip, Vehicle, VehicleServiceHistory } from '../../common/schemas/platform.schemas';
import { OperationsService } from './operations.service';

function createModelMock() {
  return {
    find: jest.fn(),
    countDocuments: jest.fn(),
    create: jest.fn(),
  };
}

describe('OperationsService', () => {
  it('computes fleet summary counts', async () => {
    const vehicleModel = createModelMock();
    const fuelLogModel = createModelMock();
    const serviceHistoryModel = createModelMock();
    const partReplacementModel = createModelMock();
    const rentalPartnerModel = createModelMock();
    const rentalPartnerTripModel = createModelMock();
    const branchModel = createModelMock();
    const driverModel = createModelMock();

    vehicleModel.find.mockReturnValue({
      lean: jest.fn().mockResolvedValue([
        { status: 'available', isDeleted: false },
        { status: 'on_road', isDeleted: false },
        { status: 'under_maintenance', isDeleted: false },
        { status: 'blocked', isDeleted: false },
      ]),
    });
    vehicleModel.countDocuments
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1);
    fuelLogModel.countDocuments.mockResolvedValue(2);
    fuelLogModel.find
      .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue([{ liters: 100, cost: 3000, vehicleId: 'v1' }]) })
      .mockReturnValueOnce({ lean: jest.fn().mockResolvedValue([{ liters: 100, cost: 3000, vehicleId: 'v1' }]) });
    serviceHistoryModel.find.mockReturnValue({ sort: jest.fn().mockReturnThis(), lean: jest.fn().mockResolvedValue([]) });

    const moduleRef = await Test.createTestingModule({
      providers: [
        OperationsService,
        { provide: getModelToken(Vehicle.name), useValue: vehicleModel },
        { provide: getModelToken(Branch.name), useValue: branchModel },
        { provide: getModelToken(Driver.name), useValue: driverModel },
        { provide: getModelToken(FuelLog.name), useValue: fuelLogModel },
        { provide: getModelToken(VehicleServiceHistory.name), useValue: serviceHistoryModel },
        { provide: getModelToken(PartReplacement.name), useValue: partReplacementModel },
        { provide: getModelToken(RentalPartner.name), useValue: rentalPartnerModel },
        { provide: getModelToken(RentalPartnerTrip.name), useValue: rentalPartnerTripModel },
      ],
    }).compile();

    const service = moduleRef.get(OperationsService);
    const summary = await service.getFleetSummary();

    expect(summary.totalFleet).toBe(4);
    expect(summary.availableCars).toBe(1);
    expect(summary.onRoad).toBe(1);
    expect(summary.underMaintenance).toBe(1);
    expect(summary.blockedVehicles).toBe(1);
    expect(summary.fuelLogsToday).toBe(2);
  });
});
