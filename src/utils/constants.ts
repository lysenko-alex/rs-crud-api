export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  INVALID_UUID: 'Invalid userId. Must be a valid UUID.',
  USER_NOT_FOUND: 'User not found.',
  MISSING_FIELDS: 'Request body does not contain required fields.',
  INVALID_BODY: 'Invalid request body.',
  SERVER_ERROR: 'Internal server error.',
  ROUTE_NOT_FOUND: 'Route not found.',
  VALIDATION_FAILED: 'Validation failed.',
  CONTENT_TYPE_REQUIRED: 'Content-Type must be application/json.',
} as const;

export const API_PATHS = {
  USERS: '/api/users',
  USERS_WITH_ID: /^\/api\/users\/(.+)$/,
} as const;

export const VALIDATION_RULES = {
  USERNAME_MIN_LENGTH: 1,
  USERNAME_MAX_LENGTH: 100,
  AGE_MIN: 0,
  AGE_MAX: 150,
  HOBBIES_MIN_LENGTH: 0,
  HOBBIES_MAX_LENGTH: 50,
  HOBBY_MAX_LENGTH: 100,
  REQUEST_BODY_MAX_SIZE: 1024 * 10,
} as const;
