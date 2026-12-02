/**
 * Stamp coin asset resolver (Cards & UI Kit 2026).
 *
 * - Earned slots use the club-specific 3D coin (kratom = gold, cannabis = emerald).
 * - Slot 10 uses the club-specific FREE coin.
 * - Empty slots 1–9 keep the numbered Street Premium coins, because the kit's
 *   "empty" coin has the numeral "01" baked into the artwork.
 */
export type StampClub = "kratom" | "cannabis";

const KIT = "/ui/cards-kit-2026/coins";
const STREET = "/ui/street-emerald-2026/stamps";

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
  return `${STREET}/stamp-0${slot}-street.png`;
}
