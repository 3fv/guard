import { isDefined, isFunction, isString } from "./Primitive.js"

/** How `assert` reports a failed check. Every field is optional. */
export interface AssertOptions {
  /** Whether an error a test function throws is written to the console. */
  logErrorsToConsole?: boolean
}

/** The resolved assert options: every field present. */
export type AssertConfig = Required<AssertOptions>

/** What `assert.lift` returns: a check that throws when `test` rejects the value. */
export type AssertLift = <T>(
  test: (value: T) => boolean,
  message: string | ((value: T) => string)
) => (nextValue: T) => void | never

/** `assert` and its `lift`. */
export interface Assert {
  /**
   * Throws when `test` (a value, or a function that gives one) is false or
   * throws. `msg` is the error, its message, or a function that gives either.
   */
  (
    test: (() => boolean) | boolean,
    msg?: null | ((err?: Error) => Error | string) | Error | string,
    overrideOptions?: AssertOptions
  ): void | never

  /** Builds a reusable check from `test` and its failure message. */
  lift: AssertLift
}

/** The error a failed check throws. */
export class AssertError extends Error {
  /**
   * @param message what failed
   * @param cause the error the test function threw, when one did
   */
  constructor(
    message: string,
    /** The error the test function threw, when one did. */
    public readonly cause?: Error
  ) {
    super(message)
  }
}

/** The options `assert` starts with: errors are not logged. */
export function createAssertDefaultOptions(): AssertConfig {
  return { logErrorsToConsole: false }
}

/** The options every check uses unless it overrides them. */
let assertConfig: AssertConfig = createAssertDefaultOptions()

/** A copy of the global assert options. */
export function getAssertOptions(): AssertConfig {
  return { ...assertConfig }
}

/** Merges `options` into the global assert options. */
export function setGlobalAssertOptions(options: AssertOptions): void {
  assertConfig = { ...assertConfig, ...options }
}

/** Builds a check that throws an `AssertError` with the given message when `test` rejects the value. */
const assertLift: AssertLift = (test, messageProvider) => nextValue => {
  if (!test(nextValue)) {
    throw new AssertError(
      isFunction(messageProvider)
        ? messageProvider(nextValue)
        : (messageProvider ?? "no message")
    )
  }
}

/** Throws when a check fails; `assert.lift` builds a reusable check. */
export const assert: Assert = Object.assign(
  (
    test: (() => boolean) | boolean,
    msg?: null | ((err?: Error) => Error | string) | Error | string,
    overrideOptions: AssertOptions = {}
  ): void | never => {
    const options = { ...assertConfig, ...overrideOptions }
    let result = false,
      error: Error = null

    try {
      result = isFunction(test) ? test() : test
    } catch (err) {
      error = err
      if (options.logErrorsToConsole) {
        // console-primitive: guard sits below @3fv/logger-proxy, so the opt-in report goes to the console
        console.error(`Assert failed: "${test}"`, err)
      }
    }

    if (!result || isDefined(error)) {
      const errOut = !msg
        ? (error?.message ?? "unknown")
        : isFunction(msg)
          ? msg(error)
          : msg

      throw isString(errOut) ? new AssertError(errOut, error) : errOut
    }
  },
  { lift: assertLift }
)
