// Localstorage persistence. Runs once at startup (hydrate) and subscribes for writes.
// Intentionally NOT using atomWithStorage — cleaner to have one place
// that knows which atoms are persisted vs. transient.
import type { createStore } from "jotai";
import { xpByKeyAtom, type FamiliarityKey } from "./familiarity";
import { dayNumberAtom } from "./day";
import { pauseOnEndAtom, sequenceAtom, type Brick } from "./sequencer";

type Store = ReturnType<typeof createStore>;

const KEY = "prisoner-escaper:v0";

type Persisted = {
  xpByKey: Record<FamiliarityKey, number>;
  dayNumber: number;
  sequence: Brick[];
  pauseOnEnd: boolean;
};

function safeLoad(): Partial<Persisted> | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<Persisted>;
  } catch {
    return null;
  }
}

function safeSave(data: Persisted): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // quota exceeded / private mode — drop silently
  }
}

export function hydrate(store: Store): void {
  const loaded = safeLoad();
  if (!loaded) return;
  if (loaded.xpByKey) store.set(xpByKeyAtom, loaded.xpByKey);
  if (typeof loaded.dayNumber === "number") store.set(dayNumberAtom, loaded.dayNumber);
  if (Array.isArray(loaded.sequence)) store.set(sequenceAtom, loaded.sequence);
  if (typeof loaded.pauseOnEnd === "boolean") store.set(pauseOnEndAtom, loaded.pauseOnEnd);
}

export function subscribePersist(store: Store): void {
  const write = () => {
    safeSave({
      xpByKey: store.get(xpByKeyAtom),
      dayNumber: store.get(dayNumberAtom),
      sequence: store.get(sequenceAtom),
      pauseOnEnd: store.get(pauseOnEndAtom),
    });
  };
  store.sub(xpByKeyAtom, write);
  store.sub(dayNumberAtom, write);
  store.sub(sequenceAtom, write);
  store.sub(pauseOnEndAtom, write);
}

export function resetAll(store: Store): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  store.set(xpByKeyAtom, {});
  store.set(dayNumberAtom, 1);
  store.set(sequenceAtom, []);
  store.set(pauseOnEndAtom, true);
}
