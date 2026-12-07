import { isNil, isPromise } from "./guards/Primitive.js"
import type { ErrorHandler } from "./types.js"

/** Receives the error a guarded call threw. */
export type GuardErrorHandler = (err: Error) => void

/** The return type of `Fn`, or `unknown` for a function that never returns. */
// unknown-boundary: a function that never returns gives no type
export type ReturnTypeOrAny<Fn extends () => unknown> =
  ReturnType<Fn> extends never ? unknown : ReturnType<Fn>

/** What `getValue` gives for a call that returns `T`: a promise of its value when `T` is a promise. */
export type GuardedValue<T> =
  T extends Promise<infer Value> ? Promise<Value> : T

/** Runs a call guarded: its error goes to the handler, and it returns nothing. */
export type GuardFn = <T>(
  fn: () => T,
  localErrorHandler?: GuardErrorHandler
) => void | Promise<void>

/** The `lift` of `guard`. */
export interface GuardLift {
  /** Binds `fn` and `localErrorHandler`: the result runs `fn` guarded when called. */
  lift: <T>(
    fn: () => T,
    localErrorHandler?: GuardErrorHandler
  ) => () => void | Promise<void>
}

/** `guard` and its `lift`. */
export type GuardTool = GuardFn & GuardLift

/** The handler a guarded call reports to when it is given none. */
let globalErrorHandler: GuardErrorHandler = null

/** Sets the handler `getValue` reports to when it is given none. */
export function setGuardErrorHandler(
  errorHandler: GuardErrorHandler = null
): void {
  globalErrorHandler = errorHandler
}

/**
 * Calls `fn` and returns its result, or `defaultValue` when the call throws,
 * rejects or gives `null` or `undefined`. The error goes to `errorHandler`, by
 * default the handler `setGuardErrorHandler` set.
 */
// unknown-boundary: the call may return a value of any type, which `T` narrows
export function getValue<Fn extends () => unknown, T extends ReturnType<Fn>>(
  fn: Fn,
  defaultValue: T = undefined,
  errorHandler: ErrorHandler = globalErrorHandler
): GuardedValue<T> {
  let result = null

  try {
    result = fn()
    if (isPromise(result)) {
      // promise-primitive: getValue returns a plain result synchronously, so it cannot await one that is a promise
      return result
        .catch(err => {
          errorHandler?.(err)
          return defaultValue
        })
        .then(value => (isNil(value) ? defaultValue : value)) as GuardedValue<T>
    }
  } catch (err) {
    errorHandler?.(err)
  }

  return (isNil(result) ? defaultValue : result) as GuardedValue<T>
}

/** Runs `fn` guarded with `localErrorHandler`; a promise result resolves to nothing. */
const guardFn: GuardFn = (fn, localErrorHandler = null) => {
  const value = getValue(fn, undefined, localErrorHandler)

  if (isPromise(value)) {
    // promise-primitive: guard returns synchronously for a plain result, so it cannot await one that is a promise
    return value.then(() => undefined)
  }
}

/** Runs a call guarded; `guard.lift` binds one to run later. */
export const guard: GuardTool = Object.assign(guardFn, {
  lift:
    <T>(fn: () => T, localErrorHandler?: GuardErrorHandler) =>
    () =>
      guardFn(fn, localErrorHandler)
})
