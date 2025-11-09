import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAppConfig } from '../../core/config/app.config';
import { ResponseWriter } from '../../core/http/response-writer';
import type { Middleware } from './types';

export function createTimeoutMiddleware(): Middleware {
  const config = getAppConfig();

  return (req: IncomingMessage, res: ServerResponse, next: () => void): void => {
    req.setTimeout(config.requestTimeout, () => {
      if (!res.headersSent) {
        ResponseWriter.writeError(res, 408, 'Request timeout', {});
      }
      req.destroy();
    });

    next();
  };
}
