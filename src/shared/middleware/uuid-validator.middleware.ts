import { validate as uuidValidate } from 'uuid';
import { ErrorResponseFactory } from '../../core/http/error-response.factory';
import type { HttpResponse } from '../../core/http/response';

export function validateUUID(uuid: string): HttpResponse | null {
  if (!uuidValidate(uuid)) {
    return ErrorResponseFactory.invalidUUID();
  }
  return null;
}

export function isValidUUID(uuid: string): boolean {
  return uuidValidate(uuid);
}
