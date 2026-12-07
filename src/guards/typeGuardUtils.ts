import type { TypeGuard, TypeGuardExtras } from "./types.js"

/** Gives the type guard `fn` a `lift` that binds a value to it, and returns `fn`. */
export function applyTypeGuardExtras<T>(fn: TypeGuard<T>): TypeGuardExtras<T> {
  return Object.assign(fn, {
    // unknown-boundary: the guard accepts a value of any type
    lift: (o: unknown) => () => fn(o)
  })
}
