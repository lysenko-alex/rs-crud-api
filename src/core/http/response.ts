import type { ErrorResponse } from '../../types/user.types';
import { HTTP_STATUS } from '../../utils/constants';

export class HttpResponse {
  private statusCode: number;
  private headers: Record<string, string>;
  private body: unknown;

  private constructor(statusCode: number) {
    this.statusCode = statusCode;
    this.headers = {
      'Content-Type': 'application/json',
    };
    this.body = null;
  }

  static ok(data: unknown): HttpResponse {
    const response = new HttpResponse(HTTP_STATUS.OK);
    response.body = data;
    return response;
  }

  static created(data: unknown): HttpResponse {
    const response = new HttpResponse(HTTP_STATUS.CREATED);
    response.body = data;
    return response;
  }

  static noContent(): HttpResponse {
    return new HttpResponse(HTTP_STATUS.NO_CONTENT);
  }

  static badRequest(message: string, errors: Record<string, string> = {}): HttpResponse {
    const response = new HttpResponse(HTTP_STATUS.BAD_REQUEST);
    response.body = { message, errors };
    return response;
  }

  static notFound(message: string, errors: Record<string, string> = {}): HttpResponse {
    const response = new HttpResponse(HTTP_STATUS.NOT_FOUND);
    response.body = { message, errors };
    return response;
  }

  static internalError(message: string, errors: Record<string, string> = {}): HttpResponse {
    const response = new HttpResponse(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    response.body = { message, errors };
    return response;
  }

  static error(errorResponse: ErrorResponse, statusCode: number): HttpResponse {
    const response = new HttpResponse(statusCode);
    response.body = errorResponse;
    return response;
  }

  header(name: string, value: string): HttpResponse {
    this.headers[name] = value;
    return this;
  }

  withBody(body: unknown): HttpResponse {
    this.body = body;
    return this;
  }

  getStatusCode(): number {
    return this.statusCode;
  }

  getHeaders(): Record<string, string> {
    return { ...this.headers };
  }


  getBody(): unknown {
    return this.body;
  }
}
