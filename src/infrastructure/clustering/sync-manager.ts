import type { ILogger } from '../../core/logging/logger.interface';
import type { User } from '../../types/user.types';

export class ClusterSyncManager {
  constructor(private readonly logger: ILogger) {}

  syncIfNeeded(isWorker: boolean, method: string | undefined, user: User | undefined): void {
    if (!isWorker || !method || !['POST', 'PUT', 'DELETE'].includes(method) || !user) {
      return;
    }

    let operation: 'create' | 'update' | 'delete';
    if (method === 'POST') {
      operation = 'create';
    } else if (method === 'PUT') {
      operation = 'update';
    } else {
      operation = 'delete';
    }

    if (process.send) {
      const workerId = `Worker ${process.pid}`;
      this.logger.info(`${workerId} syncing ${operation} operation for user ${user.id}`);
      process.send({
        type: 'db-sync-delta',
        operation,
        user,
      });
    }
  }
}
