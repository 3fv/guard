# `@3fv/guard` type guards

Type guards, assertions and guarded calls for TypeScript, with helpers for
creating new guards. The other `@3fv` libraries build on it.

```sh
pnpm add @3fv/guard
```

## API

Everything is exported from the root, `@3fv/guard`. Each module is also
reachable by its path (`@3fv/guard/guards/Primitive`), but the root is the
stable entry point.

### Type guards

| Guard                                                     | True when the value is                                       |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `isNil`, `isDefined`                                      | `null` or `undefined`; neither                               |
| `isString`, `isNumber`, `isBoolean`, `isSymbol`, `isDate` | of that type (`isNumber` excludes `NaN`)                     |
| `isObject`, `isFunction`, `isPromise`, `isArray`          | an object, a function, a promise or thenable, an array       |
| `isPrimitive`, `isPrimitiveProducer`                      | a boolean, string or number; `String`, `Number` or `Boolean` |
| `isObjectType(value, Class)`                              | an instance of `Class`, or names it in `$$clazz`             |
| `isNativeClass`, `isConventionalClass`, `isClass`         | a class: `class` syntax, a capitalized function, either      |
| `instanceOf(Class)`, `createInstanceOfGuard(Class)`       | (returns a guard for the instances of `Class`)               |
| `createGenericGuard(tester)`                              | (returns `tester` as a `TypeGuard`)                          |

```ts
import { isDefined, isString } from "@3fv/guard"

const names = ["a", null, "b"].filter(isDefined) // string[]
```

`applyTypeGuardExtras(guard)` gives a guard a `lift`, which binds a value and
runs the guard later: `isFunction.lift(value)()`.

### Assertions

`assert(test, message?)` throws an `AssertError` when `test` (a boolean, or a
function that returns one) is false or throws. `message` may be a string, an
`Error` to throw as it is, or a function that returns either.
`assert.lift(test, message)` builds a reusable check.

```ts
import { assert, isString } from "@3fv/guard"

assert(port > 0, "the port must be positive")

const assertName = assert.lift(isString, value => `not a name: ${value}`)
```

The options are global (`setGlobalAssertOptions`, `getAssertOptions`) and may be
overridden per call. `createAssertDefaultOptions()` gives the defaults:
`logErrorsToConsole: false`.

### Guarded calls

`getValue(fn, defaultValue?, errorHandler?)` calls `fn` and returns its result,
or `defaultValue` when the call throws, rejects or gives `null` or `undefined`.
A promise result gives a promise. The error goes to `errorHandler`, by default
the handler set with `setGuardErrorHandler`.

`guard(fn, errorHandler?)` runs `fn` the same way and returns nothing (a promise
of nothing for a promise result). `guard.lift(fn, errorHandler?)` returns a
function that runs `fn` guarded when called.

`toNumber(value)` keeps a number and parses a string as a base-10 integer.

## Layout

| Path                                                                       | Contents                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `src/`                                                                     | The sources; `src/index.ts` is the root entry point            |
| `tests/`                                                                   | Jest tests, which import the package by name                   |
| `lib/cjs`, `lib/esm`                                                       | The build: CommonJS and ES modules with declarations (ignored) |
| `STYLE.md` is the code style, and `AGENTS.md` describes the repository for |
| contributors and coding agents, including every command.                   |

## Commands

[pnpm](https://pnpm.io) is the package manager, at the version pinned by the
`packageManager` field of `package.json`.

| Command              | What it does                                                                         |
| -------------------- | ------------------------------------------------------------------------------------ |
| `pnpm build`         | Compiles `src/` to `lib/cjs` and `lib/esm`                                           |
| `pnpm test`          | Cleans, builds and runs the tests                                                    |
| `pnpm test:coverage` | The same, with the 100% coverage threshold on the unit tests                         |
| `pnpm lint`          | ESLint, including this repository's own rules                                        |
| `pnpm check`         | Everything CI runs: format, lint, build, typecheck, coverage, package and API checks |
| `pnpm dev`           | Rebuilds and reruns the tests on change                                              |

`pnpm install` installs a [husky](https://typicode.github.io/husky/) pre-commit
hook (`.husky/pre-commit`) that runs `lockfile:verify`, `lint` and `test`, and
ends the commit at the first failure. `lockfile:verify` is the gate `pnpm check`
does not run: it reads the **staged** lockfile, so a `link:` or `file:`
reference to a local checkout cannot reach a commit. Pass `--no-verify` to skip
the hook once.

## Releasing

Releases run in GitHub Actions (`.github/workflows/release.yml`). `pnpm release`
starts a patch release; `pnpm release:minor` and `pnpm release:major` start the
others. The same is available as
`gh workflow run release.yml --ref master -f bump=<patch|minor|major>`, adding
`-f dist-tag=<tag>` to publish under a tag other than `latest`.

1. The version job installs from the lockfile, checks that the lockfile holds no
   link outside the repository, runs `pnpm check`, then bumps the version,
   commits, tags `vX.Y.Z` and pushes to `master`.
2. The publish job checks out that tag, builds it and runs `npm publish` through
   npm trusted publishing, so no npm token or two-factor prompt is involved. If
   it fails, re-run that job alone: it publishes the same tag.

Trusted publishing needs a one-time registration of the workflow on npm:

    npm trust github @3fv/guard --repo 3fv/guard --file release.yml --allow-publish
