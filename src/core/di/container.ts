import type { Factory, ServiceIdentifier, ServiceRegistration } from './types';

export class DIContainer {
  private readonly services = new Map<ServiceIdentifier<unknown>, ServiceRegistration<unknown>>();

  register<T>(identifier: ServiceIdentifier<T>, factory: Factory<T>, singleton = true): void {
    this.services.set(identifier, {
      identifier,
      factory: factory as Factory<unknown>,
      singleton,
    });
  }

  resolve<T>(identifier: ServiceIdentifier<T>): T {
    const registration = this.services.get(identifier);

    if (!registration) {
      throw new Error(`Service not found: ${String(identifier)}. Did you forget to register it?`);
    }

    if (registration.singleton && registration.instance !== undefined) {
      return registration.instance as T;
    }

    const instance = registration.factory(this) as T;

    if (registration.singleton) {
      registration.instance = instance;
    }

    return instance;
  }

  isRegistered<T>(identifier: ServiceIdentifier<T>): boolean {
    return this.services.has(identifier);
  }

  clear(): void {
    this.services.clear();
  }

  createChild(): DIContainer {
    const child = new DIContainer();
    for (const [key, value] of this.services.entries()) {
      child.services.set(key, { ...value, instance: undefined });
    }
    return child;
  }
}

let globalContainer: DIContainer | null = null;

export function getContainer(): DIContainer {
  if (globalContainer === null) {
    globalContainer = new DIContainer();
  }
  return globalContainer;
}

export function resetContainer(): void {
  globalContainer = null;
}
