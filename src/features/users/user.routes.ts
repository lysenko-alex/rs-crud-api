import type { IncomingMessage, ServerResponse } from 'node:http';
import { Router } from '../../core/routing/router';
import { validateRequest } from '../../shared/middleware/request-validator';
import type { User } from '../../types/user.types';
import type { UserController } from './user.controller';

export interface RouteHandlerResult {
  handled: boolean;
  user?: User;
}

export class UserRoutes {
  private readonly router: Router;
  private routeResult: RouteHandlerResult = { handled: false };

  constructor(private readonly controller: UserController) {
    this.router = new Router();
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // GET /api/users
    this.router.get('/api/users', async (req, res) => {
      await this.controller.getAllUsers(req, res);
      this.routeResult = { handled: true };
    });

    // GET /api/users/:userId
    this.router.get('/api/users/:userId', async (req, res, params) => {
      const userId = params.userId || '';
      const user = await this.controller.getUserById(req, res, userId);
      this.routeResult = { handled: true, user };
    });

    // POST /api/users
    this.router.post('/api/users', async (req, res) => {
      const userData = await validateRequest(req, res);
      if (!userData) {
        this.routeResult = { handled: true };
        return;
      }
      const user = await this.controller.createUser(req, res, userData);
      this.routeResult = { handled: true, user };
    });

    // PUT /api/users/:userId
    this.router.put('/api/users/:userId', async (req, res, params) => {
      const userId = params.userId || '';
      const userData = await validateRequest(req, res);
      if (!userData) {
        this.routeResult = { handled: true };
        return;
      }
      const user = await this.controller.updateUser(req, res, userId, userData);
      this.routeResult = { handled: true, user };
    });

    // DELETE /api/users/:userId
    this.router.delete('/api/users/:userId', async (req, res, params) => {
      const userId = params.userId || '';
      const user = await this.controller.deleteUser(req, res, userId);
      this.routeResult = { handled: true, user };
    });
  }

  async handleUsersRoute(req: IncomingMessage, res: ServerResponse): Promise<RouteHandlerResult> {
    this.routeResult = { handled: false };
    await this.router.handle(req, res);
    return this.routeResult;
  }
}
