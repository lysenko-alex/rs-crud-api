import { UserController } from '../features/users/user.controller';
import { InMemoryUserRepository } from '../features/users/user.repository';
import type { IUserRepository } from '../features/users/user.repository.interface';
import { UserRoutes } from '../features/users/user.routes';
import { UsersService } from '../features/users/user.service';
import type { IUsersService } from '../features/users/user.service.interface';
import { getContainer } from './di/container';
import { ConsoleLogger } from './logging/console-logger';
import { LogLevel } from './logging/logger.interface';
import type { ILogger } from './logging/logger.interface';

export function bootstrap(): {
  userRoutes: UserRoutes;
  logger: ILogger;
  repository: IUserRepository;
} {
  const container = getContainer();

  if (!container.isRegistered<ILogger>('ILogger')) {
    container.register<ILogger>('ILogger', () => new ConsoleLogger(LogLevel.INFO), true);
  }

  if (!container.isRegistered<IUserRepository>('IUserRepository')) {
    container.register<IUserRepository>('IUserRepository', () => new InMemoryUserRepository(), true);
  }

  if (!container.isRegistered<IUsersService>('IUsersService')) {
    container.register<IUsersService>(
      'IUsersService',
      (c) => new UsersService(c.resolve<IUserRepository>('IUserRepository')),
      true
    );
  }

  if (!container.isRegistered<UserController>('UserController')) {
    container.register<UserController>(
      'UserController',
      (c) => new UserController(c.resolve<IUsersService>('IUsersService')),
      true
    );
  }

  if (!container.isRegistered<UserRoutes>('UserRoutes')) {
    container.register<UserRoutes>(
      'UserRoutes',
      (c) => new UserRoutes(c.resolve<UserController>('UserController')),
      true
    );
  }

  const logger = container.resolve<ILogger>('ILogger');
  const userRoutes = container.resolve<UserRoutes>('UserRoutes');
  const repository = container.resolve<IUserRepository>('IUserRepository');

  return {
    userRoutes,
    logger,
    repository,
  };
}
