import type { IncomingMessage, ServerResponse } from 'node:http';
import type { RouteHandlerResult } from '../../features/users/user.routes';
import type { ILogger } from '../logging/logger.interface';
import { ErrorResponseFactory } from './error-response.factory';
import { ResponseWriter } from './response-writer';

export class HttpRequestHandler {
  constructor(
    private readonly routeHandler: (
      req: IncomingMessage,
      res: ServerResponse
    ) => Promise<RouteHandlerResult>,
    private readonly logger: ILogger,
    private readonly isWorker: boolean
  ) {}

  async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (this.isWorker) {
      const workerId = `Worker ${process.pid}`;
      this.logger.info(`${workerId} received: ${req.method} ${req.url}`);
    }

    try {
      const result = await this.routeHandler(req, res);

      if (!result.handled) {
        ResponseWriter.write(ErrorResponseFactory.routeNotFound(), res);
      }
    } catch (error) {
      if (!res.headersSent) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.logger.error('Request handling error', { error, message });
        ResponseWriter.write(ErrorResponseFactory.serverError(message), res);
      }
    }
  }

  extractUserForSync(
    result: RouteHandlerResult
  ): { user?: unknown; operation?: 'create' | 'update' | 'delete' } | null {
    if (!result.handled || !result.user) {
      return null;
    }

    const method = (result as { method?: string }).method || '';
    let operation: 'create' | 'update' | 'delete' | undefined;
    if (method === 'POST') {
      operation = 'create';
    } else if (method === 'PUT') {
      operation = 'update';
    } else if (method === 'DELETE') {
      operation = 'delete';
    }

    if (operation) {
      return { user: result.user, operation };
    }

    return null;
  }
}
