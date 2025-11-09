import type { WorkerInfo } from '../worker-message-handler';
import type { ILoadBalancerStrategy } from './load-balancer-strategy.interface';

export class RandomStrategy implements ILoadBalancerStrategy {
  selectWorker(workers: WorkerInfo[]): WorkerInfo | null {
    if (workers.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * workers.length);
    return workers[randomIndex];
  }
}
