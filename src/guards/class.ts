import type { ClassConstructor, TypeGuard } from "./types.js"

/** Where a function's name starts in its source: `function X` holds X at 9. */
const FunctionNameIndex = 9,
  /** The character code of `A`. */
  FirstUppercaseCode = 65,
  /** The character code of `Z`. */
  LastUppercaseCode = 90

/**
 * True when `value` is a class written with `class` syntax.
 *
 * @see https://stackoverflow.com/questions/29093396/how-do-you-check-the-difference-between-an-ecmascript-6-class-and-function/49510834
 */
// unknown-boundary: a type guard narrows a value of any type
// any-boundary: the instances of a class of unknown origin are the caller's to type
export function isNativeClass<T = any>(
  value: unknown
): value is ClassConstructor<T> {
  return typeof value === "function" && value.toString().indexOf("class") === 0
}

/**
 * True when `value` is a function whose name starts with a capital letter: a
 * class written as a function (`function MyClass`). `isClass` relies on it.
 */
// unknown-boundary: a type guard narrows a value of any type
// any-boundary: the instances of a class of unknown origin are the caller's to type
export function isConventionalClass<T = any>(
  value: unknown
): value is ClassConstructor<T> {
  if (typeof value !== "function") return false

  const code = value.toString().charCodeAt(FunctionNameIndex)

  return code >= FirstUppercaseCode && code <= LastUppercaseCode
}

/** True when `value` is a class, conventional classes included unless `includeConventional` is false. */
// unknown-boundary: a type guard narrows a value of any type
// any-boundary: the instances of a class of unknown origin are the caller's to type
export function isClass<T = any>(
  value: unknown,
  includeConventional: boolean = true
): value is ClassConstructor<T> {
  return (
    isNativeClass<T>(value) ||
    (includeConventional && isConventionalClass<T>(value))
  )
}

/** A type guard for the instances of `ctor`. */
export function createInstanceOfGuard<T, Ctor extends ClassConstructor<T>>(
  ctor: Ctor
): TypeGuard<T> {
  // unknown-boundary: a type guard narrows a value of any type
  return (o: unknown): o is T => o instanceof ctor
}

/** A type guard for the instances of `ctor`. */
export function instanceOf<T extends object, Ctor extends ClassConstructor<T>>(
  ctor: Ctor
): TypeGuard<T> {
  return createInstanceOfGuard<T, Ctor>(ctor)
}

/** The type guard `tester`. */
export function createGenericGuard<T>(tester: TypeGuard<T>): TypeGuard<T>
/** The type guard `tester` for the instances of `type`. */
export function createGenericGuard<T>(
  type: ClassConstructor<T>,
  tester: TypeGuard<T>
): TypeGuard<T>
/** The type guard of either form: `tester` when given, else the first argument. */
export function createGenericGuard<T>(
  typeOrTest: ClassConstructor<T> | TypeGuard<T>,
  tester?: TypeGuard<T>
): TypeGuard<T> {
  return tester ?? (typeOrTest as TypeGuard<T>)
}
