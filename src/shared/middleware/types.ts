import type { IncomingMessage, ServerResponse } from 'node:http';

export type Middleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void | Promise<void>
) => void | Promise<void>;

export interface MiddlewareContext {
  req: IncomingMessage;
  res: ServerResponse;
  [key: string]: unknown;
}
