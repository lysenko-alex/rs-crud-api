import type { User, UserInput } from '../../types/user.types';

export interface IUsersService {
  getAllUsers(): User[];

  getUserById(id: string): User | undefined;

  createUser(userData: UserInput): User;

  updateUser(id: string, userData: UserInput): User | undefined;

  deleteUser(id: string): boolean;
}
