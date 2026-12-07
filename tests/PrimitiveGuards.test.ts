import { describe, expect, test } from "@jest/globals"
import {
  applyTypeGuardExtras,
  isBoolean,
  isDate,
  isFunction,
  isObject,
  isObjectType,
  isPrimitive,
  isPrimitiveProducer,
  isPromise,
  isString,
  isSymbol,
  toNumber
} from "@3fv/guard"

/** A class whose instances the type guard recognizes. */
class Shape {}

describe("primitive guards", () => {
  test("isObject and isPromise", () => {
    expect(isObject({})).toBe(true)
    expect(isObject(null)).toBe(false)
    expect(isPromise(Promise.resolve(1))).toBe(true)
    expect(isPromise({ then: isString })).toBe(true)
    expect(isPromise({})).toBe(false)
    expect(isPromise(null)).toBe(false)
  })

  test("isObjectType matches instances and named class markers", () => {
    expect(isObjectType(new Shape(), Shape)).toBe(true)
    expect(isObjectType({ $$clazz: "Shape" }, Shape)).toBe(true)
    expect(isObjectType({}, Shape)).toBe(false)
    expect(isObjectType(null, Shape)).toBe(false)
  })

  test("isFunction, isSymbol, isBoolean and isDate", () => {
    expect(isFunction(isString)).toBe(true)
    expect(isFunction(null)).toBe(false)
    expect(isSymbol(Symbol("s"))).toBe(true)
    expect(isSymbol("s")).toBe(false)
    expect(isSymbol(null)).toBe(false)
    expect(isBoolean(false)).toBe(true)
    expect(isBoolean(0)).toBe(false)
    expect(isDate(new Date())).toBe(true)
    expect(isDate("2026-12-06")).toBe(false)
  })

  test("isPrimitive and isPrimitiveProducer", () => {
    expect(isPrimitive(true)).toBe(true)
    expect(isPrimitive("text")).toBe(true)
    expect(isPrimitive(1)).toBe(true)
    expect(isPrimitive({})).toBe(false)
    expect(isPrimitiveProducer(String)).toBe(true)
    expect(isPrimitiveProducer(Date)).toBe(false)
  })

  test("toNumber keeps numbers and parses strings", () => {
    expect(toNumber(5)).toBe(5)
    expect(toNumber("42")).toBe(42)
    expect(toNumber("text")).toBeNaN()
  })

  test("a guard's lift defers the check", () => {
    const isText = applyTypeGuardExtras(isString)

    expect(isText.lift("text")()).toBe(true)
    expect(isText.lift(1)()).toBe(false)
  })
})
