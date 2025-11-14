import type { WorkerInfo } from '../worker-message-handler';
import type { ILoadBalancerStrategy } from './load-balancer-strategy.interface';

export class RoundRobinStrategy implements ILoadBalancerStrategy {
  private currentIndex = 0;

  selectWorker(workers: WorkerInfo[]): WorkerInfo | null {
    if (workers.length === 0) {
      return null;
    }

    const worker = workers[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % workers.length;
    return worker;
  }
}
