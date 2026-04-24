// Visibility derivations. Keep them in state/ because they're pure derived from
// position + familiarity, not UI choices.
import type { Coord } from "./grid";
import { inBounds, keyOf, neighbors } from "./grid";
import { xpGet, type FamiliarityKey } from "./familiarity";

export type TileVisibility = {
  // 0 = fully unknown (never seen), 1 = fully clear.
  clarity: number;
  // Has any XP been gained here? Determines whether tile kind is revealed at all.
  revealed: boolean;
  // Is the player standing here?
  isHere: boolean;
  // Is this tile orthogonally adjacent to the player's current position?
  isAdjacent: boolean;
};

export function visibilityFor(
  tile: Coord,
  player: Coord,
  xpByKey: Record<FamiliarityKey, number>,
): TileVisibility {
  if (!inBounds(tile)) {
    return { clarity: 0, revealed: false, isHere: false, isAdjacent: false };
  }
  const moveXp = xpGet(xpByKey, tile, "move");
  const lookXp = xpGet(xpByKey, tile, "look");
  const total = moveXp * 1.5 + lookXp;

  const isHere = keyOf(tile) === keyOf(player);
  const isAdjacent = !isHere && neighbors(player).some((n) => keyOf(n) === keyOf(tile));
  const revealed = total > 0 || isHere;

  // Clarity ramp: 0 XP + not adjacent = pitch dark; adjacent = faint; more XP = brighter.
  let clarity = 0;
  if (isHere) clarity = 1;
  else if (revealed) clarity = Math.min(1, 0.25 + total * 0.08);
  else if (isAdjacent) clarity = 0.08; // a whisper of presence

  return { clarity, revealed, isHere, isAdjacent };
}
