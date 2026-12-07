import { afterEach, describe, expect, test } from "@jest/globals"
import { getValue, guard, setGuardErrorHandler } from "@3fv/guard"

/** The error the failing calls throw or reject with. */
const Failure = new Error("failed")

/** Throws `Failure`, as a failing call. */
function failingCall(): number {
  throw Failure
}

afterEach(() => setGuardErrorHandler(null))

describe("getValue with a promise", () => {
  test("resolves to the value, or the default when it is nil", async () => {
    await expect(
      getValue(() => Promise.resolve(5), Promise.resolve(3))
    ).resolves.toBe(5)
    await expect(
      getValue(() => Promise.resolve(null), Promise.resolve(3))
    ).resolves.toBe(3)
  })

  test("resolves a rejection to the default and reports it", async () => {
    const errors: Error[] = []

    await expect(
      getValue(
        () => Promise.reject<number>(Failure),
        Promise.resolve(7),
        error => errors.push(error)
      )
    ).resolves.toBe(7)
    expect(errors).toEqual([Failure])
  })

  test("resolves a rejection to the default without a handler", async () => {
    await expect(
      getValue(() => Promise.reject<number>(Failure), Promise.resolve(7), null)
    ).resolves.toBe(7)
  })
})

describe("getValue without a promise", () => {
  test("returns the default when the call throws and nothing handles it", () => {
    expect(getValue(failingCall, 2, null)).toBe(2)
  })

  test("reports to the global handler by default", () => {
    const errors: Error[] = []

    setGuardErrorHandler(error => errors.push(error))
    expect(getValue(failingCall, 2)).toBe(2)
    expect(errors).toEqual([Failure])
  })
})

describe("guard", () => {
  test("runs a call and returns nothing", async () => {
    expect(guard(() => 1)).toBeUndefined()
    await expect(guard(() => Promise.resolve(1))).resolves.toBeUndefined()
  })

  test("lift returns a call that runs the lifted one guarded", () => {
    const errors: Error[] = [],
      lifted = guard.lift(failingCall, error => errors.push(error))

    expect(errors).toEqual([])
    expect(lifted()).toBeUndefined()
    expect(errors).toEqual([Failure])
  })
})
