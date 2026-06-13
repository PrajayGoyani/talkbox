export * from "./redis/base";
export * from "./redis/presence";
export * from "./redis/session";
export * from "./redis/guard";

import { registry } from "@bootstrap/registry/registry";

const createProxy = (propName: string) => {
  return new Proxy({} as any, {
    get: (target, prop) => {
      const service = (registry as any)[propName];
      if (!service) return undefined;
      const value = Reflect.get(service, prop);
      return typeof value === "function" ? value.bind(service) : value;
    },
  });
};

export const baseService = createProxy("redisBaseService");
export const redisPresenceService = createProxy("redisPresenceService");
export const redisSessionService = createProxy("redisSessionService");
export const redisGuardService = createProxy("redisGuardService");
