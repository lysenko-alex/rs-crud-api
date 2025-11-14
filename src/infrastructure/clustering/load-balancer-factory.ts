import { getAppConfig } from '../../core/config/app.config';
import type { LoadBalancerStrategy } from '../../core/config/app.config';
import type { ILoadBalancerStrategy } from './strategies/load-balancer-strategy.interface';
import { RandomStrategy } from './strategies/random-strategy';
import { RoundRobinStrategy } from './strategies/round-robin-strategy';

export const LoadBalancerFactory = {
  create(strategy?: LoadBalancerStrategy): ILoadBalancerStrategy {
    const config = getAppConfig();
    const strategyToUse = strategy || config.loadBalancerStrategy;

    if (strategyToUse === 'random') {
      return new RandomStrategy();
    }
    return new RoundRobinStrategy();
  },
};
