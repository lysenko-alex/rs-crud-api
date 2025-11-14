export interface ValidationError {
  field: string;
  message: string;
}

export class ConfigValidationError extends Error {
  constructor(public readonly errors: ValidationError[]) {
    const messages = errors.map((e) => `${e.field}: ${e.message}`).join('\n');
    super(`Configuration validation failed:\n${messages}`);
    this.name = 'ConfigValidationError';
  }
}

export function validateConfigNumber(
  value: string | undefined,
  field: string,
  min?: number,
  max?: number,
  defaultValue?: number
): number {
  if (value === undefined || value === '') {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new ConfigValidationError([{ field, message: 'is required' }]);
  }

  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    throw new ConfigValidationError([{ field, message: `must be a valid number, got: ${value}` }]);
  }

  if (min !== undefined && num < min) {
    throw new ConfigValidationError([{ field, message: `must be at least ${min}, got: ${num}` }]);
  }

  if (max !== undefined && num > max) {
    throw new ConfigValidationError([{ field, message: `must be at most ${max}, got: ${num}` }]);
  }

  return num;
}

export function validateConfigEnum<T extends string>(
  value: string | undefined,
  field: string,
  allowedValues: readonly T[],
  defaultValue?: T
): T {
  if (value === undefined || value === '') {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new ConfigValidationError([{ field, message: 'is required' }]);
  }

  if (!allowedValues.includes(value as T)) {
    throw new ConfigValidationError([
      {
        field,
        message: `must be one of: ${allowedValues.join(', ')}, got: ${value}`,
      },
    ]);
  }

  return value as T;
}

export function validateConfigString(
  value: string | undefined,
  field: string,
  defaultValue?: string
): string {
  if (value === undefined || value === '') {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new ConfigValidationError([{ field, message: 'is required' }]);
  }

  return value;
}
