import { isNumber } from "./guards/Primitive.js"

/** `str` as a number: a number as it is, a string parsed as a base-10 integer. */
export function toNumber(str: string | number): number {
  return isNumber(str) ? str : parseInt(str, 10)
}
