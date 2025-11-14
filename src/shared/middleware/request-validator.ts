import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAppConfig } from '../../core/config/app.config';
import { ErrorResponseFactory } from '../../core/http/error-response.factory';
import { ResponseWriter } from '../../core/http/response-writer';
import type { UserInput } from '../../types/user.types';
import { ERROR_MESSAGES } from '../../utils/constants';

export const parseBody = (req: IncomingMessage): Promise<unknown> => {
  return new Promise((resolve, reject) => {
    const config = getAppConfig();
    let body = '';
    let bodySize = 0;

    req.on('data', (chunk: Buffer) => {
      bodySize += chunk.length;
      if (bodySize > config.validation.requestBodyMaxSize) {
        req.destroy();
        const maxSizeKB = config.validation.requestBodyMaxSize / 1024;
        reject(
          new Error(
            `Request body is too large. Maximum allowed size is ${maxSizeKB}KB (${config.validation.requestBodyMaxSize} bytes).`
          )
        );
        return;
      }
      body += chunk.toString('utf8');
    });

    req.on('end', () => {
      try {
        const parsed = body ? JSON.parse(body) : {};
        resolve(parsed);
      } catch (error) {
        reject(new Error(ERROR_MESSAGES.INVALID_BODY));
      }
    });

    req.on('error', (error) => {
      reject(error);
    });
  });
};

export const validateUserBody = (
  body: unknown
): { valid: true; data: UserInput } | { valid: false; errors: Record<string, string> } => {
  const config = getAppConfig();

  if (typeof body !== 'object' || body === null) {
    return {
      valid: false,
      errors: {
        body: 'Request body must be a valid JSON object.',
      },
    };
  }

  const userBody = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  if (userBody.username === undefined || userBody.username === null) {
    fieldErrors.username = 'Field is required.';
  } else if (typeof userBody.username !== 'string') {
    fieldErrors.username = 'Must be a string.';
  } else if (userBody.username.trim().length < config.validation.usernameMinLength) {
    fieldErrors.username = `Must be at least ${config.validation.usernameMinLength} character(s) long.`;
  } else if (userBody.username.length > config.validation.usernameMaxLength) {
    fieldErrors.username = `Must not exceed ${config.validation.usernameMaxLength} characters.`;
  }

  if (userBody.age === undefined || userBody.age === null) {
    fieldErrors.age = 'Field is required.';
  } else if (typeof userBody.age !== 'number') {
    fieldErrors.age = 'Must be a number.';
  } else if (!Number.isInteger(userBody.age)) {
    fieldErrors.age = 'Must be an integer.';
  } else if (userBody.age < config.validation.ageMin) {
    fieldErrors.age = `Must be at least ${config.validation.ageMin}.`;
  } else if (userBody.age > config.validation.ageMax) {
    fieldErrors.age = `Must not exceed ${config.validation.ageMax}.`;
  }

  if (userBody.hobbies === undefined || userBody.hobbies === null) {
    fieldErrors.hobbies = 'Field is required.';
  } else if (!Array.isArray(userBody.hobbies)) {
    fieldErrors.hobbies = 'Must be an array.';
  } else {
    if (userBody.hobbies.length > config.validation.hobbiesMaxLength) {
      fieldErrors.hobbies = `Must not contain more than ${config.validation.hobbiesMaxLength} items.`;
    } else {
      const invalidHobbies: number[] = [];
      userBody.hobbies.forEach((hobby, index) => {
        if (typeof hobby !== 'string') {
          invalidHobbies.push(index);
        } else if (hobby.trim().length === 0) {
          invalidHobbies.push(index);
        } else if (hobby.length > config.validation.hobbyMaxLength) {
          invalidHobbies.push(index);
        }
      });

      if (invalidHobbies.length > 0) {
        if (invalidHobbies.length === 1) {
          fieldErrors.hobbies = `Contains invalid item at index ${invalidHobbies[0]}. Each hobby must be a non-empty string with a maximum of ${config.validation.hobbyMaxLength} characters.`;
        } else {
          fieldErrors.hobbies = `Contains invalid items at indices ${invalidHobbies.join(', ')}. Each hobby must be a non-empty string with a maximum of ${config.validation.hobbyMaxLength} characters.`;
        }
      }
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      valid: false,
      errors: fieldErrors,
    };
  }

  return {
    valid: true,
    data: userBody as unknown as UserInput,
  };
};

export const validateRequest = async (
  req: IncomingMessage,
  res: ServerResponse
): Promise<UserInput | undefined> => {
  const contentType = req.headers['content-type'];
  if (contentType && !contentType.includes('application/json')) {
    ResponseWriter.write(ErrorResponseFactory.invalidContentType(), res);
    return undefined;
  }

  try {
    const body = await parseBody(req);
    const validationResult = validateUserBody(body);
    if (!validationResult.valid) {
      const allErrorsAreRequired = Object.values(validationResult.errors).every(
        (error) => error === 'Field is required.'
      );
      
      if (allErrorsAreRequired && Object.keys(validationResult.errors).length > 0) {
        ResponseWriter.write(ErrorResponseFactory.missingFields(), res);
      } else {
        ResponseWriter.write(ErrorResponseFactory.validationError(validationResult.errors), res);
      }
      return undefined;
    }
    return validationResult.data;
  } catch (error) {
    const message = error instanceof Error ? error.message : ERROR_MESSAGES.INVALID_BODY;
    ResponseWriter.write(ErrorResponseFactory.invalidBody(message), res);
    return undefined;
  }
};
