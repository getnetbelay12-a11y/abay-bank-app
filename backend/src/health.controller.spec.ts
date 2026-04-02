import { ConfigService } from '@nestjs/config';
import { Connection } from 'mongoose';

import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns database health details', () => {
    const connection = {
      readyState: 1,
      db: {
        databaseName: 'cbe_bank_app',
      },
    } as unknown as Connection;

    const configService = {
      get: jest.fn().mockReturnValue('cbe_bank_app'),
    } as unknown as ConfigService;

    const controller = new HealthController(connection, configService);

    expect(controller.getHealth()).toEqual({
      status: 'ok',
      database: 'connected',
      databaseName: 'cbe_bank_app',
    });
  });
});
