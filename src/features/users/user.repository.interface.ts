import type { User, UserInput } from '../../types/user.types';

export interface IUserRepository {
  getAllUsers(): User[];

  getUserById(id: string): User | undefined;

  createUser(user: User): User;

  updateUser(id: string, userData: UserInput): User | undefined;

  deleteUser(id: string): boolean;

  clear(): void;

  applyDelta(operation: 'create' | 'update' | 'delete', user: User): void;
}
