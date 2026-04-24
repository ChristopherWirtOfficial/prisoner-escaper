// Per-day transient state + the daily reset action.
// dayNumber persists; position/energy/dayStatus reset each new day.
import { atom } from "jotai";
import { START, type Coord } from "./grid";

export const MAX_ENERGY = 24;

export const dayNumberAtom = atom<number>(1);

export const positionAtom = atom<Coord>({ ...START });
export const energyAtom = atom<number>(MAX_ENERGY);

// "alive" as long as energy > 0 and the day has not formally ended.
// "ended" means the sequencer reported an end condition (death or end-of-sequence)
// and we're awaiting either a new-day reset or a fresh play call.
export type DayStatus = "alive" | "ended";
export const dayStatusAtom = atom<DayStatus>("alive");

// Timestamp of the last day-reset, for fade/flash animations.
// Derivation, not event-fire side effect.
export const lastDayResetAtAtom = atom<number>(0);

// Action: reset position, energy, status; increment day counter.
// Does NOT touch the sequencer (cursor) — callers handle cursor rewind explicitly.
export const newDayAtom = atom(null, (get, set) => {
  set(positionAtom, { ...START });
  set(energyAtom, MAX_ENERGY);
  set(dayStatusAtom, "alive");
  set(dayNumberAtom, get(dayNumberAtom) + 1);
  set(lastDayResetAtAtom, performance.now());
});
