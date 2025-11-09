import type { Server } from 'node:http';
import { getAppConfig } from '../config/app.config';
import type { ILogger } from '../logging/logger.interface';

export class GracefulShutdownManager {
  constructor(
    private readonly server: Server,
    private readonly logger: ILogger
  ) {}

  setup(): void {
    const config = getAppConfig();
    const gracefulShutdown = (signal: string) => {
      this.logger.info(`Received ${signal}, closing server...`);
      this.server.close(() => {
        this.logger.info('Server closed');
        process.exit(0);
      });

      setTimeout(() => {
        this.logger.error('Forcing server shutdown');
        process.exit(1);
      }, config.gracefulShutdownTimeout);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  }
}
