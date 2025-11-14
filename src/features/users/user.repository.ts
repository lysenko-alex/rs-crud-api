import type { User } from '../../types/user.types';
import type { IUserRepository } from './user.repository.interface';

export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map<string, User>();
  }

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

  updateUser(id: string, userData: Omit<User, 'id'>): User | undefined {
    const existingUser = this.users.get(id);
    if (!existingUser) {
      return undefined;
    }
    const updatedUser: User = { ...userData, id };
    this.users.set(id, updatedUser);
    return updatedUser;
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
    } else if (operation === 'delete') {
      this.users.delete(user.id);
    }
  }
}
