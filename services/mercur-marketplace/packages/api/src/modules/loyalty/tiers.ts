import { fasciaDaCentesimi, fasciaDaCosto, rapporto } from "./calcolo"

/**
 * Supplier discount → referrer cap, in basis points.
 * 50% → 35%, 42% → 27%, 36% → 21%, otherwise no benefit.
 * The input is already an integer basis point. Do not round it before this check.
 * When both reference and cost are known, use fasciaDaCosto instead: it compares before dividing.
 */
export function tierFor(supplierDiscountBps: number): number | null {
  return fasciaDaCentesimi(supplierDiscountBps)
}

export { fasciaDaCosto }

/** Integer discount bps. Truncates toward zero so 35.995% stays below the 36% tier. */
export function supplierDiscountBps(referenceCents: number, costCents: number): number | null {
  if (!Number.isInteger(referenceCents) || !Number.isInteger(costCents)) return null
  if (referenceCents <= 0 || costCents < 0 || costCents > referenceCents) return null
  return Math.floor(((referenceCents - costCents) * 10000) / referenceCents)
}

/** Per-line half-up rounding, once, in integer cents. Same formula as the kit. */
export function lineRewardCents(
  rewardBaseCents: number,
  qty: number,
  tierBps: number | null
): number {
  if (tierBps == null || tierBps <= 0 || rewardBaseCents <= 0 || qty <= 0) return 0
  return rapporto(rewardBaseCents * qty, tierBps, 10000)
}

export function discountCents(initialPriceCents: number, discountBps: number): number {
  if (initialPriceCents <= 0 || discountBps <= 0) return 0
  return rapporto(initialPriceCents, discountBps, 10000)
}
