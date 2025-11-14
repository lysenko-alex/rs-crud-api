

import type { DIContainer } from './container';
export type Factory<T> = (container: DIContainer) => T;

export interface ServiceRegistration<T> {
  identifier: ServiceIdentifier<T>;
  factory: Factory<T>;
  singleton: boolean;
  instance?: T;
}

export type ServiceIdentifier<T> = string | symbol | (new (...args: never[]) => T);