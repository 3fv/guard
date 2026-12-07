# Changelog

## Unreleased

### Changed (breaking)

- **Deep import paths.** The modules behind the package's `./*` subpaths were
  renamed to follow the file-naming rules. Migration: import from the root
  `@3fv/guard`, which exports everything, or use the new paths:
  - `./Tools` is now `./GuardTool`
  - `./applyTypeGuardExtras` is now `./guards/typeGuardUtils`
  - `./guards/assert` is now `./guards/Assert`
  - `./guards/primitive` is now `./guards/Primitive`
- **Assert options.** `DefaultAssertOptions` is removed; call
  `createAssertDefaultOptions()` for the defaults. Every field of
  `AssertOptions` is optional, `AssertConfig` is the resolved form, and
  `getAssertOptions` returns an `AssertConfig`. The override parameter of the
  `Assert` call signature is an `AssertOptions`.
- **`guard.lift`** returns a function that takes no arguments and runs the
  lifted call guarded with the lifted handler. It previously returned a function
  that ignored the lifted arguments and required them again. Migration: call the
  lifted function with no arguments. `GuardTool` is `GuardFn & GuardLift`.
- **`GuardFn`** is generic over the call's result: `<T>(fn: () => T, …)`.
- **Guards take `unknown`** instead of `any`: `isNil`, `isObject`, `isPromise`,
  `isObjectType`, `isString`, `isNumber`, `isFunction`, `isSymbol`, `isBoolean`,
  `isDate`, `isPrimitive`, `isPrimitiveProducer`, `isArray`, `isNativeClass`,
  `isConventionalClass` and `isClass`. Every value is still accepted.
- **Narrowed types.** `isObject` narrows to `object` (was `Object`), `isSymbol`
  to `symbol` (was `Symbol`), `isFunction` to `AnyFunction` (was `Function`) and
  `isArray` to `Array<any>`.
- **Class guards.** `isObjectType` and `createGenericGuard` take a
  `ClassConstructor<T>`. `createInstanceOfGuard` and `instanceOf` return a
  `TypeGuard<T>`, and `instanceOf` requires `T extends object`.
- **Guard types.** `TypeGuardExtras` is `TypeGuard<T> & TypeGuardLift<T>`, and
  `LiftTypeGuard` no longer uses its type parameter.
- **Guarded calls.** `getValue` returns a `GuardedValue<T>`, and its call and
  `ReturnTypeOrAny` are constrained to `() => unknown`. `setGuardErrorHandler`
  takes a `GuardErrorHandler`, or `null` to clear it.
- **Build.** The package is compiled to ES2022. Each `exports` condition has its
  own types, so CommonJS consumers under `node16` resolution get the CommonJS
  declarations. The published files are `lib/cjs`, `lib/esm`, `src`, the README
  and this changelog.

### Fixed

- `createGenericGuard(tester)` returns `tester`; the one-argument form returned
  `undefined`.

### Added

- `AssertConfig`, `createAssertDefaultOptions`, `AnyFunction`, `TypeGuardLift`,
  `GuardLift` and `GuardedValue`.
- The root entry point re-exports `Optional` and `ErrorHandler`.
