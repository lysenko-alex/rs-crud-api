export interface User {
  id: string;
  username: string;
  age: number;
  hobbies: string[];
}

export type UserInput = Omit<User, 'id'>;

export interface ErrorResponse {
  message: string;
  errors: Record<string, string>;
}

export interface HttpRequest {
  method: string;
  url: string;
  headers: Record<string, string | undefined>;
  body?: unknown;
}

export interface HttpResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body?: unknown;
}
