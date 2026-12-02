/**
 * Stamp coin asset resolver (Cards & UI Kit 2026 + Flagship UI 2026).
 *
 * - Earned slots use the club-specific 3D coin (kratom = gold, cannabis = emerald).
 * - Slot 10 uses the club-specific FREE coin.
 * - Empty slots 1–9 use the Flagship numbered coins (coin-empty-01…09), which
 *   share the same dashed-gold rim style as the kit coins.
 */
export type StampClub = "kratom" | "cannabis";

const KIT = "/ui/cards-kit-2026/coins";
const FLAGSHIP = "/ui/flagship-2026/coins";

export const STAMP_COIN = {
  kratom: {
    stamped: `${KIT}/coin-kratom-stamped-gold.png`,
    free: `${KIT}/coin-kratom-free-10.png`,
  },
  cannabis: {
    stamped: `${KIT}/coin-cannabis-stamped-emerald.png`,
    free: `${KIT}/coin-cannabis-free-10.png`,
  },
} as const satisfies Record<StampClub, { stamped: string; free: string }>;

/** `slot` is 1-based (1–10). */
export function stampSrcFor(club: StampClub, slot: number, done: boolean): string {
  if (done) return STAMP_COIN[club].stamped;
  if (slot >= 10) return STAMP_COIN[club].free;
  return `${FLAGSHIP}/coin-empty-0${slot}.png`;
}
