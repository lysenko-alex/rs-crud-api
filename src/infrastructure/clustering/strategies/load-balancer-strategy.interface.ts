import type { WorkerInfo } from '../worker-message-handler';

export interface ILoadBalancerStrategy {
  selectWorker(workers: WorkerInfo[]): WorkerInfo | null;
}
