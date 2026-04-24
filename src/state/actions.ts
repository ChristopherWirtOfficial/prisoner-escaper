// Verbs: move and look. Write-only atoms that return an outcome so the
// sequencer (or manual callers) can decide what to do with it.
import { atom } from "jotai";
import { isPassable, neighbors, step, type Dir } from "./grid";
import { addXpAtom, costFor, levelFor, xpByKeyAtom, xpGet } from "./familiarity";
import { dayStatusAtom, energyAtom, positionAtom } from "./day";

export type ActionOutcome =
  | { ok: true; kind: "move"; cost: number; exhausted: boolean }
  | { ok: true; kind: "look"; cost: number; exhausted: boolean }
  | { ok: false; reason: "blocked" }
  | { ok: false; reason: "exhausted" }
  | { ok: false; reason: "ended" };

export const MOVE_BASE_COST = 3;
export const LOOK_BASE_COST = 2;

// timestamp of the last successful action, for on-tile flash animations
export const lastActionAtAtom = atom<number>(0);

export const moveAtom = atom(null, (get, set, dir: Dir): ActionOutcome => {
  if (get(dayStatusAtom) === "ended") return { ok: false, reason: "ended" };

  const pos = get(positionAtom);
  const dest = step(pos, dir);
  if (!isPassable(dest)) return { ok: false, reason: "blocked" };

  const xpByKey = get(xpByKeyAtom);
  const destLevel = levelFor(xpGet(xpByKey, dest, "move"));
  const cost = costFor(MOVE_BASE_COST, destLevel);

  const energy = get(energyAtom);
  if (energy < cost) {
    // drain to zero to mark death clearly; position does not advance.
    set(energyAtom, 0);
    set(dayStatusAtom, "ended");
    return { ok: false, reason: "exhausted" };
  }

  set(energyAtom, energy - cost);
  set(positionAtom, dest);
  set(addXpAtom, [{ coord: dest, action: "move", amount: 1 }]);
  set(lastActionAtAtom, performance.now());

  const exhausted = energy - cost === 0;
  if (exhausted) set(dayStatusAtom, "ended");

  return { ok: true, kind: "move", cost, exhausted };
});

export const lookAtom = atom(null, (get, set): ActionOutcome => {
  if (get(dayStatusAtom) === "ended") return { ok: false, reason: "ended" };

  const pos = get(positionAtom);
  const xpByKey = get(xpByKeyAtom);
  const hereLevel = levelFor(xpGet(xpByKey, pos, "look"));
  const cost = costFor(LOOK_BASE_COST, hereLevel);

  const energy = get(energyAtom);
  if (energy < cost) {
    set(energyAtom, 0);
    set(dayStatusAtom, "ended");
    return { ok: false, reason: "exhausted" };
  }

  set(energyAtom, energy - cost);
  const grants = [
    { coord: pos, action: "look" as const, amount: 1 },
    ...neighbors(pos).map((n) => ({ coord: n, action: "look" as const, amount: 1 })),
  ];
  set(addXpAtom, grants);
  set(lastActionAtAtom, performance.now());

  const exhausted = energy - cost === 0;
  if (exhausted) set(dayStatusAtom, "ended");

  return { ok: true, kind: "look", cost, exhausted };
});
