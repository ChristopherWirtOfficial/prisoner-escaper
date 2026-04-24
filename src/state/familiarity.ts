// (tile, action) -> XP. Leveling reduces the cost of that action on that tile.
// Also drives visual familiarity (fog clarity, tile saturation).
import { atom } from "jotai";
import type { Coord } from "./grid";
import { keyOf } from "./grid";

export type ActionKind = "move" | "look";

export type FamiliarityKey = `${number},${number}:${ActionKind}`;

export function famKey(c: Coord, action: ActionKind): FamiliarityKey {
  return `${keyOf(c)}:${action}` as FamiliarityKey;
}

// XP thresholds per level. levelFor(xp) = largest L such that THRESHOLDS[L] <= xp.
// Triangle-ish growth: 0, 3, 8, 15, 25, 40, 60.
const THRESHOLDS = [0, 3, 8, 15, 25, 40, 60] as const;
export const MAX_LEVEL = THRESHOLDS.length - 1;

export function levelFor(xp: number): number {
  let lvl = 0;
  for (let i = 0; i < THRESHOLDS.length; i++) {
    const t = THRESHOLDS[i];
    if (t !== undefined && xp >= t) lvl = i;
  }
  return lvl;
}

export function xpToNext(xp: number): { cur: number; span: number; level: number } {
  const level = levelFor(xp);
  const base = THRESHOLDS[level] ?? 0;
  const next = THRESHOLDS[level + 1];
  if (next === undefined) return { cur: 1, span: 1, level };
  return { cur: xp - base, span: next - base, level };
}

export function costFor(baseCost: number, level: number): number {
  return Math.max(1, baseCost - level);
}

// Persistent. Hydrated from localStorage in persist.ts.
export const xpByKeyAtom = atom<Record<FamiliarityKey, number>>({});

// Derived getter for a single (tile, action) XP value.
export function xpGet(
  xpByKey: Record<FamiliarityKey, number>,
  c: Coord,
  action: ActionKind,
): number {
  return xpByKey[famKey(c, action)] ?? 0;
}

// Writeable action: add XP to one or more (tile, action) pairs.
export const addXpAtom = atom(
  null,
  (get, set, grants: Array<{ coord: Coord; action: ActionKind; amount: number }>) => {
    const current = get(xpByKeyAtom);
    const next: Record<FamiliarityKey, number> = { ...current };
    for (const g of grants) {
      const k = famKey(g.coord, g.action);
      next[k] = (next[k] ?? 0) + g.amount;
    }
    set(xpByKeyAtom, next);
  },
);
