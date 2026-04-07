// backend-client.ts — singleton lazy-initialized backend actor
import type { backendInterface } from "./backend";
import { createActorWithConfig } from "./config";

let _instance: backendInterface | null = null;
let _promise: Promise<backendInterface> | null = null;

async function getInstance(): Promise<backendInterface> {
  if (_instance) return _instance;
  if (_promise) return _promise;
  _promise = createActorWithConfig().then((actor) => {
    _instance = actor;
    return actor;
  });
  return _promise;
}

// Proxy that lazily calls the backend
export const backend: backendInterface = new Proxy({} as backendInterface, {
  get(_target, prop: string) {
    return (...args: unknown[]) =>
      getInstance().then((actor) =>
        (actor as unknown as Record<string, (...a: unknown[]) => unknown>)[
          prop
        ](...args),
      );
  },
});
