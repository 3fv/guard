/** A function that narrows a value to `T`. */
// any-boundary: a guard accepts a value of any type, and a guard written for a narrower input stays assignable
export type TypeGuard<T> = (o: any) => o is T

/** A constructor of `T`, whatever its parameters. */
// any-boundary: a constructor of any parameters, so that every class's constructor is assignable
export type ClassConstructor<T> = new (...args: any[]) => T

/** A function of any parameters and result. */
// any-boundary: a function of any parameters and result, the type a function guard narrows to
export type AnyFunction = (...args: any[]) => any

/** A type guard bound to a value by `lift`; it runs the guard when called. */
export type LiftTypeGuard<_T> = () => boolean

/** The `lift` a type guard gains from `applyTypeGuardExtras`. */
export interface TypeGuardLift<T> {
  /** Binds `o` to the guard: the result runs the guard on `o` when called. */
  // unknown-boundary: the guard accepts a value of any type
  lift: (o: unknown) => LiftTypeGuard<T>
}

/** A type guard with `lift`. */
export type TypeGuardExtras<T> = TypeGuard<T> & TypeGuardLift<T>
