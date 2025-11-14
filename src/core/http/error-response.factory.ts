import type { ErrorResponse } from '../../types/user.types';
import { ERROR_MESSAGES, HTTP_STATUS } from '../../utils/constants';
import { HttpResponse } from './response';

export const ErrorResponseFactory = {
  invalidUUID(): HttpResponse {
    return HttpResponse.badRequest(ERROR_MESSAGES.INVALID_UUID, {});
  },

  userNotFound(): HttpResponse {
    return HttpResponse.notFound(ERROR_MESSAGES.USER_NOT_FOUND, {});
  },

  missingFields(): HttpResponse {
    return HttpResponse.badRequest(ERROR_MESSAGES.MISSING_FIELDS, {});
  },

  invalidBody(message?: string): HttpResponse {
    return HttpResponse.badRequest(message || ERROR_MESSAGES.INVALID_BODY, {});
  },

  serverError(message?: string): HttpResponse {
    return HttpResponse.internalError(message || ERROR_MESSAGES.SERVER_ERROR, {});
  },

  routeNotFound(): HttpResponse {
    return HttpResponse.notFound(ERROR_MESSAGES.ROUTE_NOT_FOUND, {});
  },

  validationError(errors: Record<string, string>): HttpResponse {
    return HttpResponse.badRequest(ERROR_MESSAGES.VALIDATION_FAILED, errors);
  },

  invalidContentType(): HttpResponse {
    return HttpResponse.badRequest(ERROR_MESSAGES.CONTENT_TYPE_REQUIRED, {});
  },

  fromErrorResponse(
    errorResponse: ErrorResponse,
    statusCode: number = HTTP_STATUS.BAD_REQUEST
  ): HttpResponse {
    return HttpResponse.error(errorResponse, statusCode);
  },
};
