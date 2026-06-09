/**
 * Resolve a user-configured row limit.
 *
 * Returns the parsed positive integer when `raw` is a valid number, otherwise
 * the provided `fallback`. Missing, empty, non-numeric, zero, and negative
 * values all fall back to the default. Kept dependency-free so it can be used
 * in both the renderer and the utility process.
 */
export function resolveRowLimit(raw: unknown, fallback: number): number {
  const parsed = parseInt(raw as string, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}
