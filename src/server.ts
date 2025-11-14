import cluster from 'node:cluster';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { bootstrap } from './core/bootstrap';
import { getAppConfig } from './core/config/app.config';
import { HttpRequestHandler } from './core/http/request-handler';
import { GracefulShutdownManager } from './core/http/shutdown-manager';
import { ClusterSyncManager } from './infrastructure/clustering/sync-manager';
import { MiddlewareChain } from './shared/middleware/middleware-chain';
import { createTimeoutMiddleware } from './shared/middleware/timeout';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const isMainModule = process.argv[1] === __filename || process.argv[1]?.endsWith('server.ts');

export const createServer = (port?: number, isWorker = false): http.Server => {
  const config = getAppConfig();
  const serverPort = port || config.port;

  const { userRoutes, logger } = bootstrap();

  const syncManager = new ClusterSyncManager(logger);

  const routeHandler = async (req: http.IncomingMessage, res: http.ServerResponse) => {
    const result = await userRoutes.handleUsersRoute(req, res);

    syncManager.syncIfNeeded(isWorker, req.method, result.user);

    return result;
  };

  const requestHandler = new HttpRequestHandler(routeHandler, logger, isWorker);

  // Create middleware chain: timeout -> request handler
  const middlewareChain = MiddlewareChain.create(
    createTimeoutMiddleware(),
    async (req, res, next) => {
      await requestHandler.handle(req, res);
      next();
    }
  );

  const server = http.createServer(async (req, res) => {
    await middlewareChain.execute(req, res);
  });

  const shutdownManager = new GracefulShutdownManager(server, logger);
  shutdownManager.setup();

  server.listen(serverPort, () => {
    if (isWorker) {
      logger.info(`Worker ${process.pid} listening on port ${serverPort}`);
    } else {
      logger.info(`Server is running on port ${serverPort}`);
    }
  });

  return server;
};

if (
  !process.env.WORKER_PORT &&
  !process.env.CLUSTER_MODE &&
  cluster.isPrimary &&
  isMainModule
) {
  createServer();
}

export default createServer;
