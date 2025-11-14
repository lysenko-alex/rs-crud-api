import type { Worker } from 'node:cluster';
import type { ILogger } from '../../core/logging/logger.interface';
import { isValidDbSyncDeltaMessage } from '../../shared/guards/type-guards';

export interface WorkerInfo {
  worker: Worker;
  port: number;
  index: number;
}

export class WorkerMessageHandler {
  constructor(private readonly logger: ILogger) {}

  handleMessage(message: unknown, senderWorker: Worker, allWorkers: WorkerInfo[]): void {
    if (isValidDbSyncDeltaMessage(message)) {
      this.handleDeltaSync(message, senderWorker, allWorkers);
    } else {
      this.logger.warn('Unknown message type received from worker', {
        workerId: senderWorker.id,
        messageType:
          typeof message === 'object' && message !== null
            ? (message as { type?: unknown }).type
            : 'unknown',
      });
    }
  }

  private handleDeltaSync(
    message: { type: string; operation: 'create' | 'update' | 'delete'; user: unknown },
    senderWorker: Worker,
    allWorkers: WorkerInfo[]
  ): void {
    allWorkers.forEach((w) => {
      if (w.worker.id !== senderWorker.id) {
        try {
          w.worker.send({
            type: 'db-update-delta',
            operation: message.operation,
            user: message.user,
          });
        } catch (error) {
          const err = error as { code?: string };
          if (err.code !== 'EPIPE') {
            this.logger.error(`Error sending message to worker ${w.worker.id}`, {
              error,
            });
          }
        }
      }
    });
  }

}
