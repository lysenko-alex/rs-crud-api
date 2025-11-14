import type { User } from '../../types/user.types';

export function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    typeof obj.id === 'string' &&
    typeof obj.username === 'string' &&
    typeof obj.age === 'number' &&
    Array.isArray(obj.hobbies) &&
    obj.hobbies.every((hobby) => typeof hobby === 'string')
  );
}

export function isValidDbSyncDeltaMessage(
  value: unknown
): value is { type: string; operation: 'create' | 'update' | 'delete'; user: User } {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    obj.type === 'db-sync-delta' &&
    (obj.operation === 'create' || obj.operation === 'update' || obj.operation === 'delete') &&
    isUser(obj.user)
  );
}

export function isValidDbUpdateDeltaMessage(
  value: unknown
): value is { type: string; operation: 'create' | 'update' | 'delete'; user: User } {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  return (
    obj.type === 'db-update-delta' &&
    (obj.operation === 'create' || obj.operation === 'update' || obj.operation === 'delete') &&
    isUser(obj.user)
  );
}

