import { v4 as uuidv4 } from 'uuid';
import { DataSanitizer } from '../../shared/utils/sanitizer';
import type { User, UserInput } from '../../types/user.types';
import type { IUserRepository } from './user.repository.interface';
import type { IUsersService } from './user.service.interface';

export class UsersService implements IUsersService {
  constructor(private readonly repository: IUserRepository) {}

  getAllUsers(): User[] {
    return this.repository.getAllUsers();
  }

  getUserById(id: string): User | undefined {
    return this.repository.getUserById(id);
  }

  createUser(userData: UserInput): User {
    const sanitized = DataSanitizer.sanitizeUserData(userData);

    const newUser: User = {
      id: uuidv4(),
      username: sanitized.username,
      age: sanitized.age,
      hobbies: sanitized.hobbies,
    };

    return this.repository.createUser(newUser);
  }

  updateUser(id: string, userData: UserInput): User | undefined {
    const sanitized = DataSanitizer.sanitizeUserData(userData);

    return this.repository.updateUser(id, {
      username: sanitized.username,
      age: sanitized.age,
      hobbies: sanitized.hobbies,
    });
  }

  deleteUser(id: string): boolean {
    return this.repository.deleteUser(id);
  }
}
