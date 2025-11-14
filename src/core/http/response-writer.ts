import type { ServerResponse } from 'node:http';
import type { HttpResponse } from './response';

export const ResponseWriter = {
  write(response: HttpResponse, res: ServerResponse): void {
    const statusCode = response.getStatusCode();
    const headers = response.getHeaders();
    const body = response.getBody();

    if (statusCode === 204) {
      res.writeHead(statusCode, headers);
      res.end();
      return;
    }

    const jsonBody = JSON.stringify(body);
    res.writeHead(statusCode, headers);
    res.end(jsonBody);
  },

  writeError(
    res: ServerResponse,
    statusCode: number,
    message: string,
    errors: Record<string, string> = {}
  ): void {
    const errorResponse = {
      message,
      errors,
    };
    const jsonBody = JSON.stringify(errorResponse);

    res.writeHead(statusCode, {
      'Content-Type': 'application/json',
    });
    res.end(jsonBody);
  },
};
