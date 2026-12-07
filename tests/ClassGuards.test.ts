import { describe, expect, test } from "@jest/globals"
import {
  createGenericGuard,
  createInstanceOfGuard,
  instanceOf,
  isClass,
  isConventionalClass,
  isNativeClass,
  isString
} from "@3fv/guard"

/** A native class. */
class Base {}

/** A subclass of `Base`. */
class Derived extends Base {}

/** A class written as a capitalized function. */
function Conventional(): void {}

/** A function that is no class. */
function plain(): void {}

describe("class guards", () => {
  test("isNativeClass recognizes class syntax only", () => {
    expect(isNativeClass(Base)).toBe(true)
    expect(isNativeClass(Conventional)).toBe(false)
    expect(isNativeClass("class")).toBe(false)
  })

  test("isConventionalClass recognizes capitalized functions", () => {
    expect(isConventionalClass(Conventional)).toBe(true)
    expect(isConventionalClass(plain)).toBe(false)
    expect(isConventionalClass(5)).toBe(false)
  })

  test("isClass includes conventional classes unless told not to", () => {
    expect(isClass(Base)).toBe(true)
    expect(isClass(Conventional)).toBe(true)
    expect(isClass(Conventional, false)).toBe(false)
    expect(isClass(plain)).toBe(false)
  })

  test("instance-of guards test the prototype chain", () => {
    expect(createInstanceOfGuard(Base)(new Derived())).toBe(true)
    expect(instanceOf(Derived)(new Base())).toBe(false)
    expect(instanceOf(Derived)(new Derived())).toBe(true)
  })

  test("createGenericGuard returns the tester in either form", () => {
    expect(createGenericGuard(isString)).toBe(isString)
    expect(createGenericGuard(String, isString)).toBe(isString)
  })
})
