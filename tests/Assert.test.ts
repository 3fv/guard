import { afterEach, describe, expect, jest, test } from "@jest/globals"
import {
  assert,
  AssertError,
  createAssertDefaultOptions,
  getAssertOptions,
  isString,
  setGlobalAssertOptions
} from "@3fv/guard"

/** The error a failing test function throws. */
const Failure = new Error("boom")

/** The error `call` throws, or `null` when it returns. */
function errorThrownBy(call: () => void): Error {
  try {
    call()
  } catch (error) {
    return error
  }
  return null
}

/** Throws `Failure`, as a failing test function. */
function failingTest(): boolean {
  throw Failure
}

afterEach(() => {
  setGlobalAssertOptions(createAssertDefaultOptions())
  jest.restoreAllMocks()
})

describe("assert options", () => {
  test("start at the defaults and return a copy", () => {
    const options = getAssertOptions()

    expect(options).toEqual(createAssertDefaultOptions())
    expect(options).not.toBe(getAssertOptions())
  })

  test("merge global overrides", () => {
    setGlobalAssertOptions({ logErrorsToConsole: true })
    expect(getAssertOptions()).toEqual({ logErrorsToConsole: true })
  })
})

describe("assert", () => {
  test("passes a true value or test function", () => {
    expect(() => assert(true)).not.toThrow()
    expect(() => assert(() => true)).not.toThrow()
  })

  test("throws an AssertError with a default message", () => {
    expect(() => assert(false)).toThrow(new AssertError("unknown"))
  })

  test("throws an AssertError with the given message", () => {
    expect(() => assert(false, "custom")).toThrow(new AssertError("custom"))
    expect(() =>
      assert(
        () => false,
        () => "from function"
      )
    ).toThrow(new AssertError("from function"))
  })

  test("throws the given error as it is", () => {
    const error = new Error("given")

    expect(() => assert(false, error)).toThrow(error)
    expect(() => assert(false, () => error)).toThrow(error)
  })

  test("wraps a throwing test function's error as the cause", () => {
    const thrown = errorThrownBy(() => assert(failingTest))

    expect(thrown).toBeInstanceOf(AssertError)
    expect(thrown).toMatchObject({ message: "boom", cause: Failure })
  })

  test("logs a throwing test function's error when asked to", () => {
    const logError = jest.spyOn(console, "error").mockImplementation(() => {})

    expect(() =>
      assert(failingTest, null, { logErrorsToConsole: true })
    ).toThrow(AssertError)
    expect(logError).toHaveBeenCalledTimes(1)
  })
})

describe("assert.lift", () => {
  test("returns a check that passes a matching value", () => {
    expect(() => assert.lift(isString, "not a string")("text")).not.toThrow()
  })

  test("returns a check that throws the given or computed message", () => {
    expect(() => assert.lift(isString, "not a string")(5)).toThrow(
      new AssertError("not a string")
    )
    expect(() =>
      assert.lift(isString, (value: number) => `bad ${value}`)(5)
    ).toThrow(new AssertError("bad 5"))
  })

  test("falls back to a fixed message", () => {
    expect(() => assert.lift(isString, null)(5)).toThrow(
      new AssertError("no message")
    )
  })
})
