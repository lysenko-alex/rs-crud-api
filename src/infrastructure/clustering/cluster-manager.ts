import cluster, { type Worker } from 'node:cluster';
import http from 'node:http';
import os from 'node:os';
import dotenv from 'dotenv';
import { bootstrap } from '../../core/bootstrap';
import { getAppConfig } from '../../core/config/app.config';
import { ErrorResponseFactory } from '../../core/http/error-response.factory';
import { ResponseWriter } from '../../core/http/response-writer';
import { isValidDbUpdateDeltaMessage } from '../../shared/guards/type-guards';
import { LoadBalancerFactory } from './load-balancer-factory';
import type { WorkerInfo } from './worker-message-handler';
import { WorkerMessageHandler } from './worker-message-handler';

dotenv.config();

process.env.CLUSTER_MODE = 'true';

import { createServer } from '../../server';

const config = getAppConfig();
const PORT = config.port;
const numCPUs = os.availableParallelism();
const numWorkers = numCPUs - 1;

if (cluster.isPrimary) {
  const { logger } = bootstrap();
  logger.info(`Primary process ${process.pid} is running`);
  logger.info(`Starting ${numWorkers} workers`);

  const workers: WorkerInfo[] = [];
  const messageHandler = new WorkerMessageHandler(logger);
  const loadBalancerStrategy = LoadBalancerFactory.create();

  for (let i = 0; i < numWorkers; i++) {
    const workerPort = PORT + i + 1;
    const worker = cluster.fork({
      WORKER_PORT: workerPort.toString(),
      WORKER_INDEX: i.toString(),
    });

    const workerInfo: WorkerInfo = {
      worker,
      port: workerPort,
      index: i,
    };

    workers.push(workerInfo);

    worker.on('message', (message: unknown) => {
      messageHandler.handleMessage(message, worker, workers);
    });
  }

  const loadBalancer = http.createServer((req: http.IncomingMessage, res: http.ServerResponse) => {
    const workerInfo = loadBalancerStrategy.selectWorker(workers);
    if (!workerInfo) {
      ResponseWriter.write(ErrorResponseFactory.serverError('No workers available'), res);
      return;
    }

    logger.info(
      `${req.method} ${req.url} → Worker ${workerInfo.index + 1} (port ${workerInfo.port}, PID: ${workerInfo.worker.process.pid})`
    );

    const options = {
      hostname: 'localhost',
      port: workerInfo.port,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        'X-Forwarded-For': req.socket.remoteAddress,
      },
    };

    const proxyReq = http.request(options, (proxyRes: http.IncomingMessage) => {
      logger.info(
        `Worker ${workerInfo.index + 1} responded with ${proxyRes.statusCode} for ${req.method} ${req.url}`
      );
      res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (error: Error) => {
      logger.error('Proxy error', { error });
      if (!res.headersSent) {
        ResponseWriter.write(ErrorResponseFactory.serverError('Proxy error'), res);
      }
    });

    req.on('data', (chunk: Buffer) => {
      proxyReq.write(chunk);
    });

    req.on('end', () => {
      proxyReq.end();
    });

    req.on('error', (_error: Error) => {
      proxyReq.destroy();
      if (!res.headersSent) {
        ResponseWriter.write(ErrorResponseFactory.serverError('Request error'), res);
      }
    });
  });

  loadBalancer.listen(PORT, () => {
    logger.info(`Load balancer listening on port ${PORT}`);
    workers.forEach((w) => {
      logger.info(`Worker ${w.index + 1} will listen on port ${w.port}`);
    });
  });

  loadBalancer.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      logger.error(`Port ${PORT} is already in use. Load balancer cannot start.`);
      logger.error('Please ensure no other process is using this port, or change the PORT in your .env file.');
      process.exit(1);
    } else {
      logger.error('Load balancer error', { error });
      process.exit(1);
    }
  });

  cluster.on('exit', (worker: Worker, code: number | null, signal: string | null) => {
    logger.warn(`Worker ${worker.process.pid} died (code: ${code}, signal: ${signal})`);
    logger.info('Starting a new worker');

    const workerInfo = workers.find((w) => w.worker.id === worker.id);
    if (workerInfo) {
      const newWorker = cluster.fork({
        WORKER_PORT: workerInfo.port.toString(),
        WORKER_INDEX: workerInfo.index.toString(),
      });

      workerInfo.worker = newWorker;

      newWorker.on('message', (message: unknown) => {
        messageHandler.handleMessage(message, newWorker, workers);
      });
    }
  });
} else {
  const workerPortEnv = process.env.WORKER_PORT;
  if (!workerPortEnv) {
    console.error('ERROR: WORKER_PORT environment variable is not set for worker process');
    process.exit(1);
  }
  const workerPort = Number(workerPortEnv);
  if (Number.isNaN(workerPort) || workerPort <= 0) {
    console.error(`ERROR: Invalid WORKER_PORT value: ${workerPortEnv}`);
    process.exit(1);
  }

  const { repository, logger: workerLogger } = bootstrap();
  
  workerLogger.info(`Worker ${process.pid} starting on port ${workerPort}`);

  process.on('message', (message: unknown) => {
    if (isValidDbUpdateDeltaMessage(message)) {
      const operation = message.operation;
      const user = message.user;
      if (operation && user) {
        workerLogger.info(
          `Worker ${process.pid} applying ${operation} operation for user ${user.id}`
        );
        repository.applyDelta(operation, user);
      }
    }
  });

  createServer(workerPort, true);
}
