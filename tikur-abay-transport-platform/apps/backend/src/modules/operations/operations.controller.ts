import { Body, Controller, Get, Post } from '@nestjs/common';

import { CreateFuelLogDto } from './dto/create-fuel-log.dto';
import { CreatePartReplacementDto } from './dto/create-part-replacement.dto';
import { CreateVehicleServiceHistoryDto } from './dto/create-vehicle-service-history.dto';
import { OperationsService } from './operations.service';

@Controller('operations')
export class OperationsController {
  constructor(private readonly operationsService: OperationsService) {}

  @Get('fleet-summary')
  getFleetSummary() {
    return this.operationsService.getFleetSummary();
  }

  @Get('available-vehicles')
  getAvailableVehicles() {
    return this.operationsService.getAvailableVehicles();
  }

  @Get('unavailable-vehicles')
  getUnavailableVehicles() {
    return this.operationsService.getUnavailableVehicles();
  }

  @Get('fuel-logs')
  getFuelLogs() {
    return this.operationsService.getFuelLogs();
  }

  @Get('maintenance-due')
  getMaintenanceDue() {
    return this.operationsService.getMaintenanceDue();
  }

  @Get('tire-due')
  getTireDue() {
    return this.operationsService.getTireDue();
  }

  @Get('parts-history')
  getPartsHistory() {
    return this.operationsService.getPartsHistory();
  }

  @Get('vehicle-status-board')
  getVehicleStatusBoard() {
    return this.operationsService.getVehicleStatusBoard();
  }

  @Get('alerts')
  getAlerts() {
    return this.operationsService.getAlerts();
  }

  @Get('rental-partners/performance')
  getRentalPartnerPerformance() {
    return this.operationsService.getRentalPartnerPerformance();
  }

  @Get('rental-partners/recommended')
  getRecommendedRentalPartners() {
    return this.operationsService.getRecommendedRentalPartners();
  }

  @Post('/fuel-logs')
  createFuelLog(@Body() dto: CreateFuelLogDto) {
    return this.operationsService.createFuelLog(dto);
  }

  @Post('/vehicle-service-history')
  createVehicleServiceHistory(@Body() dto: CreateVehicleServiceHistoryDto) {
    return this.operationsService.createVehicleServiceHistory(dto);
  }

  @Post('/part-replacements')
  createPartReplacement(@Body() dto: CreatePartReplacementDto) {
    return this.operationsService.createPartReplacement(dto);
  }
}
