import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Middleware } from './types';

export class MiddlewareChain {
  private readonly middlewares: Middleware[] = [];

  use(middleware: Middleware): void {
    this.middlewares.push(middleware);
  }

  async execute(req: IncomingMessage, res: ServerResponse): Promise<void> {
    let index = 0;

    const next = async (): Promise<void> => {
      if (index >= this.middlewares.length) {
        return;
      }

      const middleware = this.middlewares[index];
      index++;

      await middleware(req, res, next);
    };

    await next();
  }

  static create(...middlewares: Middleware[]): MiddlewareChain {
    const chain = new MiddlewareChain();
    middlewares.forEach((m) => chain.use(m));
    return chain;
  }
}
