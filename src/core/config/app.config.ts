import dotenv from 'dotenv';
import { validateConfigEnum, validateConfigNumber } from './config.validator';

dotenv.config();

export type LoadBalancerStrategy = 'round-robin' | 'random';

export interface AppConfig {
  port: number;
  requestTimeout: number;
  gracefulShutdownTimeout: number;

  clusterMode: boolean;
  loadBalancerStrategy: LoadBalancerStrategy;

  validation: {
    usernameMinLength: number;
    usernameMaxLength: number;
    ageMin: number;
    ageMax: number;
    hobbiesMinLength: number;
    hobbiesMaxLength: number;
    hobbyMaxLength: number;
    requestBodyMaxSize: number;
  };
}

class AppConfigImpl implements AppConfig {
  public readonly port: number;
  public readonly requestTimeout: number;
  public readonly gracefulShutdownTimeout: number;
  public readonly clusterMode: boolean;
  public readonly loadBalancerStrategy: LoadBalancerStrategy;
  public readonly validation: AppConfig['validation'];

  constructor() {
    this.port = validateConfigNumber(process.env.PORT, 'PORT', 1, 65535, 4000);

    this.requestTimeout = validateConfigNumber(
      process.env.REQUEST_TIMEOUT,
      'REQUEST_TIMEOUT',
      1000,
      300000,
      30000
    );

    this.gracefulShutdownTimeout = validateConfigNumber(
      process.env.GRACEFUL_SHUTDOWN_TIMEOUT,
      'GRACEFUL_SHUTDOWN_TIMEOUT',
      1000,
      60000,
      10000
    );

    this.clusterMode = process.env.CLUSTER_MODE === 'true';
    this.loadBalancerStrategy = validateConfigEnum(
      process.env.LOAD_BALANCER_STRATEGY,
      'LOAD_BALANCER_STRATEGY',
      ['round-robin', 'random'] as const,
      'round-robin'
    );

    this.validation = {
      usernameMinLength: validateConfigNumber(
        process.env.USERNAME_MIN_LENGTH,
        'USERNAME_MIN_LENGTH',
        1,
        1000,
        1
      ),
      usernameMaxLength: validateConfigNumber(
        process.env.USERNAME_MAX_LENGTH,
        'USERNAME_MAX_LENGTH',
        1,
        10000,
        100
      ),
      ageMin: validateConfigNumber(process.env.AGE_MIN, 'AGE_MIN', 0, 1000, 0),
      ageMax: validateConfigNumber(process.env.AGE_MAX, 'AGE_MAX', 1, 10000, 150),
      hobbiesMinLength: validateConfigNumber(
        process.env.HOBBIES_MIN_LENGTH,
        'HOBBIES_MIN_LENGTH',
        0,
        1000,
        0
      ),
      hobbiesMaxLength: validateConfigNumber(
        process.env.HOBBIES_MAX_LENGTH,
        'HOBBIES_MAX_LENGTH',
        0,
        10000,
        50
      ),
      hobbyMaxLength: validateConfigNumber(
        process.env.HOBBY_MAX_LENGTH,
        'HOBBY_MAX_LENGTH',
        1,
        10000,
        100
      ),
      requestBodyMaxSize: validateConfigNumber(
        process.env.REQUEST_BODY_MAX_SIZE,
        'REQUEST_BODY_MAX_SIZE',
        1024, // 1KB minimum
        10485760, // 10MB maximum
        10240 // 10KB default
      ),
    };
  }
}

let configInstance: AppConfig | null = null;

export function getAppConfig(): AppConfig {
  if (configInstance === null) {
    configInstance = new AppConfigImpl();
  }
  return configInstance;
}

export function resetConfig(): void {
  configInstance = null;
}
