import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryUserRepository } from '../../../src/features/users/user.repository';
import type { User } from '../../../src/types/user.types';

describe('InMemoryUserRepository', () => {
  let repository: InMemoryUserRepository;

  beforeEach(() => {
    repository = new InMemoryUserRepository();
  });

  describe('CRUD operations', () => {
    it('should create and retrieve a user', () => {
      const user: User = {
        id: '1',
        username: 'Test',
        age: 25,
        hobbies: ['reading'],
      };

      repository.createUser(user);
      const retrieved = repository.getUserById('1');

      expect(retrieved).toEqual(user);
    });

    it('should update an existing user', () => {
      const user: User = {
        id: '1',
        username: 'Original',
        age: 20,
        hobbies: [],
      };
      repository.createUser(user);

      const updated = repository.updateUser('1', {
        username: 'Updated',
        age: 30,
        hobbies: ['coding'],
      });

      expect(updated?.username).toBe('Updated');
      expect(updated?.age).toBe(30);
      expect(updated?.hobbies).toEqual(['coding']);
    });

    it('should delete a user', () => {
      const user: User = {
        id: '1',
        username: 'Test',
        age: 25,
        hobbies: [],
      };
      repository.createUser(user);

      const deleted = repository.deleteUser('1');
      expect(deleted).toBe(true);
      expect(repository.getUserById('1')).toBeUndefined();
    });
  });

  describe('Cluster synchronization', () => {
    it('should apply delta create operation', () => {
      const user: User = {
        id: '1',
        username: 'Test',
        age: 25,
        hobbies: [],
      };

      repository.applyDelta('create', user);

      expect(repository.getUserById('1')).toEqual(user);
    });

    it('should apply delta update operation', () => {
      const user: User = {
        id: '1',
        username: 'Original',
        age: 20,
        hobbies: [],
      };
      repository.createUser(user);

      const updated: User = {
        id: '1',
        username: 'Updated',
        age: 30,
        hobbies: ['coding'],
      };

      repository.applyDelta('update', updated);

      expect(repository.getUserById('1')).toEqual(updated);
    });

    it('should apply delta delete operation', () => {
      const user: User = {
        id: '1',
        username: 'Test',
        age: 25,
        hobbies: [],
      };
      repository.createUser(user);

      repository.applyDelta('delete', user);

      expect(repository.getUserById('1')).toBeUndefined();
    });
  });
});
