import type { IncomingMessage, ServerResponse } from 'node:http';
import type { HttpMethod, Route, RouteHandler } from './route.types';

export class Router {
  private readonly routes: Route[] = [];

  get(path: string, handler: RouteHandler): void {
    this.register('GET', path, handler);
  }

  post(path: string, handler: RouteHandler): void {
    this.register('POST', path, handler);
  }

  put(path: string, handler: RouteHandler): void {
    this.register('PUT', path, handler);
  }

  delete(path: string, handler: RouteHandler): void {
    this.register('DELETE', path, handler);
  }

  register(method: HttpMethod, path: string, handler: RouteHandler): void {
    const { pattern, paramNames } = this.parsePath(path);
    this.routes.push({
      method,
      path,
      handler,
      pattern,
      paramNames,
    });
  }

  async handle(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    const method = (req.method || 'GET') as HttpMethod;
    const url = req.url || '/';
    const path = url.split('?')[0].split('#')[0];

    for (const route of this.routes) {
      if (route.method !== method) {
        continue;
      }

      const match = path.match(route.pattern);
      if (match) {
        const params: Record<string, string> = {};
        route.paramNames.forEach((name, index) => {
          params[name] = match[index + 1] || '';
        });

        await route.handler(req, res, params);
        return true;
      }
    }

    return false;
  }

  private parsePath(path: string): {
    pattern: RegExp;
    paramNames: string[];
  } {
    const paramNames: string[] = [];
    let patternString = path;

    const placeholders: string[] = [];
    let placeholderIndex = 0;
    
    patternString = patternString.replace(/:(\w+)/g, (_, paramName) => {
      paramNames.push(paramName);
      const placeholder = `__PARAM_${placeholderIndex++}__`;
      placeholders.push(placeholder);
      return placeholder;
    });

    patternString = patternString.replace(/[.+*?^${}()|[\]\\]/g, '\\$&');

    placeholders.forEach((placeholder) => {
      patternString = patternString.replace(placeholder, '([^/]+)');
    });

    patternString = `^${patternString}$`;

    return {
      pattern: new RegExp(patternString),
      paramNames,
    };
  }

  getRoutes(): ReadonlyArray<Route> {
    return [...this.routes];
  }
}
