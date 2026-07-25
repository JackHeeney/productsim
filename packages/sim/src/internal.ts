/** Shared internal helpers — not part of the public sim API. */
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}
