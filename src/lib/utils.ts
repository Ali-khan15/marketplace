export { cn } from "cn"

/** Shows a toast-friendly message for anything an action throws. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again."
}
