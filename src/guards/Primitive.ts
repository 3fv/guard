// lodash-module: lodash is CommonJS and Node's ESM loader cannot read its named exports, so each function comes from its own module
import _isFunction from "lodash/isFunction.js"
// lodash-module: lodash is CommonJS and Node's ESM loader cannot read its named exports, so each function comes from its own module
import _isNil from "lodash/isNil.js"
// lodash-module: lodash is CommonJS and Node's ESM loader cannot read its named exports, so each function comes from its own module
import _isNumber from "lodash/isNumber.js"
// lodash-module: lodash is CommonJS and Node's ESM loader cannot read its named exports, so each function comes from its own module
import _isObject from "lodash/isObject.js"
// lodash-module: lodash is CommonJS and Node's ESM loader cannot read its named exports, so each function comes from its own module
import _isString from "lodash/isString.js"

import { applyTypeGuardExtras } from "./typeGuardUtils.js"
import type { AnyFunction, ClassConstructor } from "./types.js"

/** `undefined` or `null`. */
export type UndefinedOrNull = undefined | null

/** A primitive value: a boolean, a string or a number. */
export type Primitive = boolean | string | number

/** A function that produces a primitive (`String`, `Number`, `Boolean`). */
// any-boundary: a producer accepts arguments of any type
export type PrimitiveProducer<P extends Primitive = Primitive> = (
  ...args: any[]
) => P

/** A value that names its class, which `isObjectType` reads. */
interface ClassMarked {
  /** The name of the value's class. */
  $$clazz?: string
}

/** The primitive producers: `String`, `Number` and `Boolean`. */
export const PrimitiveProducers = Array<PrimitiveProducer>(
  String,
  Number,
  Boolean
)

/** True when `o` is `null` or `undefined`. */
// unknown-boundary: a type guard narrows a value of any type
export function isNil(o: unknown): o is UndefinedOrNull {
  return _isNil(o)
}

/** True when `o` is neither `null` nor `undefined`. */
export function isDefined<T>(o: T): o is NonNullable<T> {
  return !isNil(o)
}

/** True when `o` is an object or a function. */
// unknown-boundary: a type guard narrows a value of any type
export function isObject(o: unknown): o is object {
  return !isNil(o) && _isObject(o)
}

/** True when `o` is a promise or a thenable. */
// unknown-boundary: a type guard narrows a value of any type
// any-boundary: the value of a promise of unknown origin is the caller's to type
export function isPromise(o: unknown): o is Promise<any> {
  return (
    isObject(o) &&
    (o instanceof Promise || isFunction((o as PromiseLike<unknown>).then))
  )
}

/** True when `o` is an instance of `type`, or names `type`'s class in `$$clazz`. */
// unknown-boundary: a type guard narrows a value of any type
export function isObjectType<T>(o: unknown, type: ClassConstructor<T>): o is T {
  return (
    !isNil(o) && (o instanceof type || (o as ClassMarked).$$clazz === type.name)
  )
}

/** True when `o` is a string. */
// unknown-boundary: a type guard narrows a value of any type
export function isString(o: unknown): o is string {
  return !isNil(o) && _isString(o)
}

/** True when `o` is a number other than `NaN`. */
// unknown-boundary: a type guard narrows a value of any type
export function isNumber(o: unknown): o is number {
  return !isNil(o) && _isNumber(o) && !isNaN(o)
}

/** True when `o` is a function; `isFunction.lift` binds a value to it. */
export const isFunction = applyTypeGuardExtras<AnyFunction>(
  // unknown-boundary: a type guard narrows a value of any type
  function isFunction(o: unknown): o is AnyFunction {
    return !isNil(o) && _isFunction(o)
  }
)

/** True when `o` is a symbol. */
// unknown-boundary: a type guard narrows a value of any type
export function isSymbol(o: unknown): o is symbol {
  return typeof o === "symbol"
}

/** True when `o` is a boolean. */
// unknown-boundary: a type guard narrows a value of any type
export function isBoolean(o: unknown): o is boolean {
  return typeof o === "boolean"
}

/** True when `o` is a `Date`. */
// unknown-boundary: a type guard narrows a value of any type
export function isDate(o: unknown): o is Date {
  return o instanceof Date
}

/** True when `o` is one of the `PrimitiveProducers`. */
// unknown-boundary: a type guard narrows a value of any type
export function isPrimitiveProducer<P extends Primitive = Primitive>(
  o: unknown
): o is PrimitiveProducer<P> {
  return PrimitiveProducers.includes(o as PrimitiveProducer)
}

/** True when `o` is a boolean, a string or a number. */
// unknown-boundary: a type guard narrows a value of any type
export function isPrimitive(o: unknown): o is Primitive {
  return isBoolean(o) || isString(o) || isNumber(o)
}
