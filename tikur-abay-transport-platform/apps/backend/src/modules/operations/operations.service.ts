import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import {
  Branch,
  BranchDocument,
  Driver,
  DriverDocument,
  FuelLog,
  FuelLogDocument,
  PartReplacement,
  PartReplacementDocument,
  RentalPartner,
  RentalPartnerDocument,
  RentalPartnerTrip,
  RentalPartnerTripDocument,
  Vehicle,
  VehicleDocument,
  VehicleServiceHistory,
  VehicleServiceHistoryDocument,
} from '../../common/schemas/platform.schemas';
import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { CreatePartReplacementDto } from './dto/create-part-replacement.dto';
import { CreateVehicleServiceHistoryDto } from './dto/create-vehicle-service-history.dto';

type VehicleStatus =
  | 'available'
  | 'assigned'
  | 'loading'
  | 'on_road'
  | 'offloading'
  | 'in_djibouti'
  | 'under_maintenance'
  | 'blocked'
  | 'offline'
  | 'reserved'
  | 'accident';

const STATUS_BUCKETS: VehicleStatus[] = [
  'available',
  'assigned',
  'loading',
  'on_road',
  'offloading',
  'in_djibouti',
  'under_maintenance',
  'blocked',
  'offline',
];

@Injectable()
export class OperationsService {
  constructor(
    @InjectModel(Vehicle.name) private readonly vehicleModel: Model<VehicleDocument>,
    @InjectModel(Branch.name) private readonly branchModel: Model<BranchDocument>,
    @InjectModel(Driver.name) private readonly driverModel: Model<DriverDocument>,
    @InjectModel(FuelLog.name) private readonly fuelLogModel: Model<FuelLogDocument>,
    @InjectModel(VehicleServiceHistory.name)
    private readonly serviceHistoryModel: Model<VehicleServiceHistoryDocument>,
    @InjectModel(PartReplacement.name)
    private readonly partReplacementModel: Model<PartReplacementDocument>,
    @InjectModel(RentalPartner.name)
    private readonly rentalPartnerModel: Model<RentalPartnerDocument>,
    @InjectModel(RentalPartnerTrip.name)
    private readonly rentalPartnerTripModel: Model<RentalPartnerTripDocument>,
  ) {}

  async getFleetSummary() {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [vehicles, fuelLogsToday, fuelLogsWeek, fuelLogsMonth, dueSoon, rentalCars] =
      await Promise.all([
        this.vehicleModel.find({ isDeleted: false }).lean(),
        this.fuelLogModel.countDocuments({ filledAt: { $gte: startOfDay } }),
        this.fuelLogModel.find({ filledAt: { $gte: startOfWeek } }).lean(),
        this.fuelLogModel.find({ filledAt: { $gte: startOfMonth } }).lean(),
        this.getMaintenanceDue(14),
        this.vehicleModel.countDocuments({ isExternalRental: true, isDeleted: false }),
      ]);

    const totalFleet = vehicles.length;
    const availableCars = vehicles.filter((vehicle) => vehicle.status === 'available').length;
    const onRoad = vehicles.filter((vehicle) =>
      ['assigned', 'loading', 'on_road', 'offloading', 'in_djibouti'].includes(vehicle.status),
    ).length;
    const underMaintenance = vehicles.filter((vehicle) => vehicle.status === 'under_maintenance').length;
    const blockedVehicles = vehicles.filter((vehicle) =>
      ['blocked', 'accident'].includes(vehicle.status),
    ).length;

    const litersThisWeek = fuelLogsWeek.reduce((sum, item) => sum + item.liters, 0);
    const fuelCostThisMonth = fuelLogsMonth.reduce((sum, item) => sum + item.cost, 0);
    const activeVehicles = Math.max(
      1,
      new Set(fuelLogsWeek.map((item) => String(item.vehicleId))).size,
    );

    return {
      totalFleet,
      availableCars,
      onRoad,
      underMaintenance,
      blockedVehicles,
      rentedExternalCars: rentalCars,
      fuelLogsToday,
      serviceDueSoon: dueSoon.length,
      litersThisWeek,
      fuelCostThisMonth,
      averageFuelPerActiveVehicle: Number((litersThisWeek / activeVehicles).toFixed(1)),
    };
  }

  async getVehicleStatusBoard() {
    const vehicles = await this.vehicleModel
      .find({ isDeleted: false })
      .populate('branchId', 'name code')
      .populate('driverId', 'fullName')
      .lean();

    const grouped = STATUS_BUCKETS.map((status) => ({
      status,
      count: vehicles.filter((vehicle) => vehicle.status === status).length,
    }));

    return {
      grouped,
      vehicles: vehicles.map((vehicle) => ({
        id: String(vehicle._id),
        vehicleCode: vehicle.vehicleCode,
        plateNumber: vehicle.plateNumber,
        branch: this.branchLabel(vehicle.branchId),
        currentStatus: vehicle.status,
        currentKm: vehicle.currentKm ?? 0,
        driver: this.driverLabel(vehicle.driverId),
        currentTrip: vehicle.currentTrip ?? 'Unassigned',
        lastGpsAt: vehicle.lastGpsAt ?? null,
        availability: vehicle.availability,
        action: vehicle.status === 'available' ? 'Assign Trip' : 'Inspect',
      })),
    };
  }

  async getAvailableVehicles() {
    return this.mapAvailabilityVehicles({
      status: 'available',
      availability: 'ready',
    });
  }

  async getUnavailableVehicles() {
    const vehicles = await this.vehicleModel
      .find({
        isDeleted: false,
        $or: [
          { status: { $in: ['assigned', 'loading', 'on_road', 'offloading', 'in_djibouti', 'under_maintenance', 'blocked', 'offline', 'reserved', 'accident'] } },
          { availability: 'unavailable' },
        ],
      })
      .populate('branchId', 'name code')
      .lean();

    return vehicles.map((vehicle) => ({
      id: String(vehicle._id),
      vehicleCode: vehicle.vehicleCode,
      type: vehicle.type,
      branch: this.branchLabel(vehicle.branchId),
      currentKm: vehicle.currentKm ?? 0,
      currentStatus: vehicle.status,
      reason: vehicle.unavailableReason ?? vehicle.status.replaceAll('_', ' '),
    }));
  }

  async getFuelLogs(limit = 12) {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [logs, fuelLogsToday, weeklyLogs, monthlyLogs, activeVehicles] = await Promise.all([
      this.fuelLogModel
        .find({})
        .sort({ filledAt: -1 })
        .limit(limit)
        .populate('vehicleId', 'vehicleCode')
        .populate('driverId', 'fullName')
        .lean(),
      this.fuelLogModel.countDocuments({ filledAt: { $gte: startOfDay } }),
      this.fuelLogModel.find({ filledAt: { $gte: startOfWeek } }).lean(),
      this.fuelLogModel.find({ filledAt: { $gte: startOfMonth } }).lean(),
      this.vehicleModel.countDocuments({
        isDeleted: false,
        status: { $in: ['assigned', 'loading', 'on_road', 'offloading', 'in_djibouti'] },
      }),
    ]);

    const totalLitersThisWeek = weeklyLogs.reduce((sum, item) => sum + item.liters, 0);
    const totalFuelCostThisMonth = monthlyLogs.reduce((sum, item) => sum + item.cost, 0);

    return {
      summary: {
        fuelLogsToday,
        totalLitersThisWeek,
        totalFuelCostThisMonth,
        averageFuelPerActiveVehicle: Number(
          (totalLitersThisWeek / Math.max(activeVehicles, 1)).toFixed(1),
        ),
      },
      logs: logs.map((log) => ({
        id: String(log._id),
        vehicle: this.vehicleLabel(log.vehicleId),
        driver: this.driverLabel(log.driverId),
        date: log.filledAt,
        station: log.station,
        liters: log.liters,
        cost: log.cost,
        odometerKm: log.odometerKm,
        receipt: log.receiptNumber ?? 'Pending',
      })),
    };
  }

  async getPartsHistory() {
    const [vehicles, services, parts] = await Promise.all([
      this.vehicleModel.find({ isDeleted: false }).sort({ vehicleCode: 1 }).lean(),
      this.serviceHistoryModel.find({}).sort({ servicedAt: -1 }).lean(),
      this.partReplacementModel.find({}).sort({ replacedAt: -1 }).lean(),
    ]);

    return vehicles.map((vehicle) => {
      const vehicleId = String(vehicle._id);
      const vehicleServices = services.filter((entry) => String(entry.vehicleId) === vehicleId);
      const vehicleParts = parts.filter((entry) => String(entry.vehicleId) === vehicleId);
      const lastTireChange = vehicleParts.find((entry) => entry.category === 'tire');
      const lastMaintenance = vehicleServices[0];
      const lastPart = vehicleParts[0];
      const nextServiceDue = this.getNextServiceDue(lastMaintenance, vehicle.currentKm ?? 0);

      return {
        vehicleId,
        vehicleCode: vehicle.vehicleCode,
        lastTireChangeDate: lastTireChange?.replacedAt ?? null,
        lastTireChangeKm: lastTireChange?.replacedKm ?? null,
        nextTireDueKm: lastTireChange?.nextDueKm ?? null,
        lastMaintenanceDate: lastMaintenance?.servicedAt ?? null,
        lastMaintenanceKm: lastMaintenance?.serviceKm ?? null,
        lastPartReplaced: lastPart?.partName ?? 'None logged',
        partReplacementDate: lastPart?.replacedAt ?? null,
        nextServiceDue,
        overdue: nextServiceDue.overdue,
      };
    });
  }

  async getMaintenanceDue(daysAhead = 14) {
    const vehicles = await this.vehicleModel.find({ isDeleted: false }).lean();
    const services = await this.serviceHistoryModel.find({}).sort({ servicedAt: -1 }).lean();
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() + daysAhead);

    return vehicles
      .map((vehicle) => {
        const latest = services.find((entry) => String(entry.vehicleId) === String(vehicle._id));
        if (!latest) {
          return {
            vehicleCode: vehicle.vehicleCode,
            branch: vehicle.branchId ? String(vehicle.branchId) : 'Unknown',
            currentKm: vehicle.currentKm ?? 0,
            nextServiceDueKm: null,
            nextServiceDueDate: null,
            overdue: false,
            daysUntilDue: null,
          };
        }

        const kmDue = (latest.nextServiceDueKm ?? 0) - (vehicle.currentKm ?? 0);
        const dateDue = latest.nextServiceDueDate;
        const isDateDue = dateDue ? dateDue <= cutoff : false;
        const overdue =
          (latest.nextServiceDueKm ?? Number.MAX_SAFE_INTEGER) <= (vehicle.currentKm ?? 0) ||
          (dateDue ? dateDue <= now : false);

        return {
          vehicleCode: vehicle.vehicleCode,
          branchId: vehicle.branchId,
          currentKm: vehicle.currentKm ?? 0,
          nextServiceDueKm: latest.nextServiceDueKm ?? null,
          nextServiceDueDate: latest.nextServiceDueDate ?? null,
          overdue,
          daysUntilDue: dateDue
            ? Math.ceil((dateDue.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            : null,
          dueSoon:
            overdue ||
            kmDue <= 2_000 ||
            isDateDue,
        };
      })
      .filter((item) => item.dueSoon);
  }

  async getTireDue() {
    const vehicles = await this.vehicleModel.find({ isDeleted: false }).lean();
    const parts = await this.partReplacementModel
      .find({ category: 'tire' })
      .sort({ replacedAt: -1 })
      .lean();

    return vehicles
      .map((vehicle) => {
        const tireEntry = parts.find((entry) => String(entry.vehicleId) === String(vehicle._id));
        const nextTireDueKm = tireEntry?.nextDueKm ?? null;
        const remainingKm = nextTireDueKm === null ? null : nextTireDueKm - (vehicle.currentKm ?? 0);
        return {
          vehicleCode: vehicle.vehicleCode,
          currentKm: vehicle.currentKm ?? 0,
          lastTireChangeDate: tireEntry?.replacedAt ?? null,
          lastTireChangeKm: tireEntry?.replacedKm ?? null,
          nextTireDueKm,
          dueSoon: remainingKm !== null ? remainingKm <= 1_500 : false,
          overdue: remainingKm !== null ? remainingKm <= 0 : false,
        };
      })
      .filter((item) => item.dueSoon || item.overdue);
  }

  async getRentalPartnerPerformance() {
    const [partners, trips] = await Promise.all([
      this.rentalPartnerModel.find({ isActive: true }).lean(),
      this.rentalPartnerTripModel.find({}).lean(),
    ]);

    const rows = partners.map((partner) => {
      const partnerTrips = trips.filter((trip) => String(trip.partnerId) === String(partner._id));
      const tripCount = partnerTrips.length;
      const onTimeTrips = partnerTrips.filter((trip) => trip.onTime && !trip.cancelled).length;
      const delayCount = partnerTrips.filter((trip) => trip.delayMinutes > 0).length;
      const cancellationCount = partnerTrips.filter((trip) => trip.cancelled).length;
      const incidentCount = partnerTrips.filter((trip) => trip.incident).length;
      const totalSpend = partnerTrips.reduce((sum, trip) => sum + trip.rentalCost, 0);
      const totalResponse = partnerTrips.reduce((sum, trip) => sum + trip.responseMinutes, 0);
      const avgCost = tripCount > 0 ? totalSpend / tripCount : 0;
      const avgResponse = tripCount > 0 ? totalResponse / tripCount : 0;
      const onTimeRate = tripCount > 0 ? (onTimeTrips / tripCount) * 100 : 0;
      const performanceScore = Number(
        (
          onTimeRate * 0.45 +
          Math.max(0, 100 - delayCount * 7) * 0.15 +
          Math.max(0, 100 - cancellationCount * 18) * 0.2 +
          Math.max(0, 100 - incidentCount * 20) * 0.1 +
          Math.max(0, 100 - avgResponse) * 0.1
        ).toFixed(1)
      );

      return {
        partnerId: String(partner._id),
        partnerName: partner.partnerName,
        tripsHandled: tripCount,
        onTimeRate: Number(onTimeRate.toFixed(1)),
        delayCount,
        cancellationCount,
        incidentCount,
        averageRentalCost: Number(avgCost.toFixed(2)),
        totalSpend: Number(totalSpend.toFixed(2)),
        responseMinutes: Number(avgResponse.toFixed(1)),
        performanceScore,
        recommended: false,
      };
    });

    const topScore = Math.max(...rows.map((row) => row.performanceScore), 0);
    return rows
      .map((row) => ({
        ...row,
        recommended: row.performanceScore === topScore && row.tripsHandled > 0,
      }))
      .sort((left, right) => right.performanceScore - left.performanceScore);
  }

  async getRecommendedRentalPartners() {
    const rows = await this.getRentalPartnerPerformance();
    return rows.filter((row) => row.recommended).slice(0, 3);
  }

  async getAlerts() {
    const [maintenanceDue, tireDue, vehicles, fuelData] = await Promise.all([
      this.getMaintenanceDue(14),
      this.getTireDue(),
      this.vehicleModel.find({ isDeleted: false }).lean(),
      this.getFuelLogs(50),
    ]);

    const alerts: Array<{ type: string; severity: 'info' | 'warning' | 'danger'; message: string }> = [];
    const blockedCount = vehicles.filter((vehicle) => ['blocked', 'accident'].includes(vehicle.status)).length;
    const staleOdometer = vehicles.filter((vehicle) => !vehicle.lastGpsAt || this.hoursSince(vehicle.lastGpsAt) > 24).length;
    const activeTrips = vehicles.filter((vehicle) =>
      ['assigned', 'loading', 'on_road', 'offloading', 'in_djibouti'].includes(vehicle.status),
    );
    const activeVehicleIdsWithFuel = new Set(fuelData.logs.map((log) => log.vehicle));

    if (maintenanceDue.some((item) => item.overdue)) {
      alerts.push({
        type: 'maintenance_overdue',
        severity: 'danger',
        message: `${maintenanceDue.filter((item) => item.overdue).length} vehicles have overdue maintenance.`,
      });
    }

    if (tireDue.some((item) => item.overdue || item.dueSoon)) {
      alerts.push({
        type: 'tire_due',
        severity: tireDue.some((item) => item.overdue) ? 'danger' : 'warning',
        message: `${tireDue.length} vehicles need tire review soon.`,
      });
    }

    if (blockedCount > 0) {
      alerts.push({
        type: 'blocked_vehicles',
        severity: 'danger',
        message: `${blockedCount} vehicles are blocked or marked for accident follow-up.`,
      });
    }

    const missingFuel = activeTrips.filter((vehicle) => !activeVehicleIdsWithFuel.has(vehicle.vehicleCode));
    if (missingFuel.length > 0) {
      alerts.push({
        type: 'missing_fuel_log',
        severity: 'warning',
        message: `${missingFuel.length} active trips have no recent fuel log.`,
      });
    }

    if (staleOdometer > 0) {
      alerts.push({
        type: 'stale_odometer',
        severity: 'warning',
        message: `${staleOdometer} vehicles have stale GPS or odometer updates.`,
      });
    }

    const availableByBranch = new Map<string, number>();
    for (const vehicle of vehicles) {
      const branchKey = vehicle.branchId ? String(vehicle.branchId) : 'unassigned';
      const count = availableByBranch.get(branchKey) ?? 0;
      if (vehicle.status === 'available') {
        availableByBranch.set(branchKey, count + 1);
      } else if (!availableByBranch.has(branchKey)) {
        availableByBranch.set(branchKey, 0);
      }
    }

    const branchIdsNeedingFleet = [...availableByBranch.entries()]
      .filter(([, count]) => count === 0)
      .map(([branchId]) => branchId);
    if (branchIdsNeedingFleet.length > 0) {
      alerts.push({
        type: 'no_available_vehicle_in_branch',
        severity: 'warning',
        message: `${branchIdsNeedingFleet.length} branches currently have no available internal vehicle.`,
      });
      alerts.push({
        type: 'rental_partner_required',
        severity: 'info',
        message: 'Rental partner support is required for at least one branch.',
      });
    }

    return alerts;
  }

  async createFuelLog(dto: CreateFuelLogDto) {
    return this.fuelLogModel.create({
      vehicleId: new Types.ObjectId(dto.vehicleId),
      driverId: dto.driverId ? new Types.ObjectId(dto.driverId) : undefined,
      filledAt: new Date(dto.filledAt),
      station: dto.station,
      liters: dto.liters,
      cost: dto.cost,
      odometerKm: dto.odometerKm,
      receiptNumber: dto.receiptNumber,
    });
  }

  async createVehicleServiceHistory(dto: CreateVehicleServiceHistoryDto) {
    return this.serviceHistoryModel.create({
      vehicleId: new Types.ObjectId(dto.vehicleId),
      serviceType: dto.serviceType,
      servicedAt: new Date(dto.servicedAt),
      serviceKm: dto.serviceKm,
      nextServiceDueKm: dto.nextServiceDueKm,
      nextServiceDueDate: dto.nextServiceDueDate ? new Date(dto.nextServiceDueDate) : undefined,
      vendor: dto.vendor,
      notes: dto.notes,
    });
  }

  async createPartReplacement(dto: CreatePartReplacementDto) {
    return this.partReplacementModel.create({
      vehicleId: new Types.ObjectId(dto.vehicleId),
      partName: dto.partName,
      category: dto.category,
      replacedAt: new Date(dto.replacedAt),
      replacedKm: dto.replacedKm,
      nextDueKm: dto.nextDueKm,
      vendor: dto.vendor,
      notes: dto.notes,
    });
  }

  private async mapAvailabilityVehicles(filters: Record<string, unknown>) {
    const vehicles = await this.vehicleModel
      .find({ isDeleted: false, ...filters })
      .populate('branchId', 'name code')
      .lean();

    return vehicles.map((vehicle) => ({
      id: String(vehicle._id),
      vehicleCode: vehicle.vehicleCode,
      type: vehicle.type,
      branch: this.branchLabel(vehicle.branchId),
      capacity: vehicle.capacity ?? 'Standard',
      currentKm: vehicle.currentKm ?? 0,
      readyStatus: vehicle.availability,
      assignTripAction: 'Assign Trip',
    }));
  }

  private getNextServiceDue(
    latest: VehicleServiceHistoryDocument | VehicleServiceHistory | undefined,
    currentKm: number,
  ) {
    if (!latest) {
      return {
        dueKm: null,
        dueDate: null,
        overdue: false,
      };
    }

    return {
      dueKm: latest.nextServiceDueKm ?? null,
      dueDate: latest.nextServiceDueDate ?? null,
      overdue:
        (latest.nextServiceDueKm ?? Number.MAX_SAFE_INTEGER) <= currentKm ||
        (latest.nextServiceDueDate ? latest.nextServiceDueDate <= new Date() : false),
    };
  }

  private vehicleLabel(vehicle: unknown) {
    if (!vehicle || typeof vehicle !== 'object') {
      return 'Unknown vehicle';
    }
    const candidate = vehicle as { vehicleCode?: string };
    return candidate.vehicleCode ?? 'Unknown vehicle';
  }

  private driverLabel(driver: unknown) {
    if (!driver || typeof driver !== 'object') {
      return 'Unassigned';
    }
    const candidate = driver as { fullName?: string };
    return candidate.fullName ?? 'Unassigned';
  }

  private branchLabel(branch: unknown) {
    if (!branch || typeof branch !== 'object') {
      return 'Unassigned';
    }
    const candidate = branch as { name?: string; code?: string };
    return candidate.code ? `${candidate.name} (${candidate.code})` : candidate.name ?? 'Unassigned';
  }

  private hoursSince(value: Date) {
    return (Date.now() - value.getTime()) / (1000 * 60 * 60);
  }
}
