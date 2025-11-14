import type { IncomingMessage, ServerResponse } from 'node:http';
import { ErrorResponseFactory } from '../../core/http/error-response.factory';
import { HttpResponse } from '../../core/http/response';
import { ResponseWriter } from '../../core/http/response-writer';
import { validateUUID } from '../../shared/middleware/uuid-validator.middleware';
import type { User } from '../../types/user.types';
import type { IUsersService } from './user.service.interface';

export class UserController {
  constructor(private readonly usersService: IUsersService) {}

  async getAllUsers(_req: IncomingMessage, res: ServerResponse): Promise<void> {
    const users = this.usersService.getAllUsers();
    ResponseWriter.write(HttpResponse.ok(users), res);
  }

  async getUserById(
    _req: IncomingMessage,
    res: ServerResponse,
    userId: string
  ): Promise<User | undefined> {
    const validationError = validateUUID(userId);
    if (validationError) {
      ResponseWriter.write(validationError, res);
      return undefined;
    }

    const user = this.usersService.getUserById(userId);
    if (!user) {
      ResponseWriter.write(ErrorResponseFactory.userNotFound(), res);
      return undefined;
    }

    ResponseWriter.write(HttpResponse.ok(user), res);
    return user;
  }

  async createUser(
    _req: IncomingMessage,
    res: ServerResponse,
    userData: { username: string; age: number; hobbies: string[] }
  ): Promise<User> {
    const newUser = this.usersService.createUser(userData);
    ResponseWriter.write(HttpResponse.created(newUser), res);
    return newUser;
  }

  async updateUser(
    _req: IncomingMessage,
    res: ServerResponse,
    userId: string,
    userData: { username: string; age: number; hobbies: string[] }
  ): Promise<User | undefined> {
    const validationError = validateUUID(userId);
    if (validationError) {
      ResponseWriter.write(validationError, res);
      return undefined;
    }

    const updatedUser = this.usersService.updateUser(userId, userData);
    if (!updatedUser) {
      ResponseWriter.write(ErrorResponseFactory.userNotFound(), res);
      return undefined;
    }

    ResponseWriter.write(HttpResponse.ok(updatedUser), res);
    return updatedUser;
  }

  async deleteUser(
    _req: IncomingMessage,
    res: ServerResponse,
    userId: string
  ): Promise<User | undefined> {
    const validationError = validateUUID(userId);
    if (validationError) {
      ResponseWriter.write(validationError, res);
      return undefined;
    }

    const user = this.usersService.getUserById(userId);
    if (!user) {
      ResponseWriter.write(ErrorResponseFactory.userNotFound(), res);
      return undefined;
    }

    this.usersService.deleteUser(userId);
    ResponseWriter.write(HttpResponse.noContent(), res);
    return user;
  }
}
