import { beforeEach, describe, expect, it } from 'vitest';
import type { IUserRepository } from '../../../src/features/users/user.repository.interface';
import { UsersService } from '../../../src/features/users/user.service';
import type { User, UserInput } from '../../../src/types/user.types';

class MockUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  createUser(user: User): User {
    this.users.set(user.id, user);
    return user;
  }

  updateUser(id: string, userData: UserInput): User | undefined {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    const updated = { ...userData, id };
    this.users.set(id, updated);
    return updated;
  }

  deleteUser(id: string): boolean {
    return this.users.delete(id);
  }

  clear(): void {
    this.users.clear();
  }

  applyDelta(operation: 'create' | 'update' | 'delete', user: User): void {
    if (operation === 'create' || operation === 'update') {
      this.users.set(user.id, user);
    } else {
      this.users.delete(user.id);
    }
  }
}

describe('UsersService', () => {
  let service: UsersService;
  let repository: MockUserRepository;

  beforeEach(() => {
    repository = new MockUserRepository();
    service = new UsersService(repository);
  });

  describe('getAllUsers', () => {
    it('should return empty array when no users exist', () => {
      expect(service.getAllUsers()).toEqual([]);
    });

    it('should return all users', () => {
      const user1: User = { id: '1', username: 'User1', age: 20, hobbies: [] };
      const user2: User = { id: '2', username: 'User2', age: 25, hobbies: [] };
      repository.createUser(user1);
      repository.createUser(user2);

      const users = service.getAllUsers();
      expect(users).toHaveLength(2);
      expect(users).toContainEqual(user1);
      expect(users).toContainEqual(user2);
    });
  });

  describe('getUserById', () => {
    it('should return undefined for non-existent user', () => {
      expect(service.getUserById('non-existent')).toBeUndefined();
    });

    it('should return user when found', () => {
      const user: User = { id: '1', username: 'Test', age: 30, hobbies: [] };
      repository.createUser(user);

      expect(service.getUserById('1')).toEqual(user);
    });
  });

  describe('createUser', () => {
    it('should create a new user with generated UUID', () => {
      const userData: UserInput = {
        username: '  Test User  ',
        age: 25,
        hobbies: ['  reading  ', '  coding  '],
      };

      const created = service.createUser(userData);

      expect(created.id).toBeDefined();
      expect(created.username).toBe('Test User'); // Trimmed
      expect(created.age).toBe(25);
      expect(created.hobbies).toEqual(['reading', 'coding']); // Trimmed
      expect(service.getUserById(created.id)).toEqual(created);
    });
  });

  describe('updateUser', () => {
    it('should return undefined for non-existent user', () => {
      const userData: UserInput = {
        username: 'Updated',
        age: 30,
        hobbies: [],
      };

      expect(service.updateUser('non-existent', userData)).toBeUndefined();
    });

    it('should update existing user', () => {
      const user: User = { id: '1', username: 'Original', age: 20, hobbies: [] };
      repository.createUser(user);

      const userData: UserInput = {
        username: '  Updated  ',
        age: 30,
        hobbies: ['  new hobby  '],
      };

      const updated = service.updateUser('1', userData);

      expect(updated).toBeDefined();
      expect(updated?.username).toBe('Updated'); // Trimmed
      expect(updated?.age).toBe(30);
      expect(updated?.hobbies).toEqual(['new hobby']); // Trimmed
    });
  });

  describe('deleteUser', () => {
    it('should return false for non-existent user', () => {
      expect(service.deleteUser('non-existent')).toBe(false);
    });

    it('should delete existing user', () => {
      const user: User = { id: '1', username: 'Test', age: 20, hobbies: [] };
      repository.createUser(user);

      expect(service.deleteUser('1')).toBe(true);
      expect(service.getUserById('1')).toBeUndefined();
    });
  });
});
