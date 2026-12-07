/** True when `o` is an array. */
// unknown-boundary: a type guard narrows a value of any type
// any-boundary: the elements of an array of unknown origin are the caller's to type
export function isArray(o: unknown): o is Array<any> {
  return Array.isArray(o)
}
