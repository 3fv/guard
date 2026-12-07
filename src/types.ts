/** A value that may be absent. */
export type Optional<T> = T | null | undefined

/** Receives an error. */
export type ErrorHandler<E extends Error = Error> = (err: E) => void
