// requestAnimationFrame-driven tick loop. A registry of tick functors keyed by name,
// each called every frame with realNow. The only place React's useEffect is allowed to
// touch the time axis is via this loop (and its registrations).
import type { createStore } from "jotai";
import { realNowAtom } from "../state/clock";
import { tickSequencerAtom } from "../state/sequencer";

type Store = ReturnType<typeof createStore>;
type TickFn = (realNow: number) => void;

const functors = new Map<string, TickFn>();

export function registerTick(name: string, fn: TickFn): () => void {
  functors.set(name, fn);
  return () => {
    functors.delete(name);
  };
}

let rafHandle = 0;
let running = false;

export function startTickLoop(store: Store): void {
  if (running) return;
  running = true;

  // Register the two always-on functors.
  registerTick("clock", (realNow) => {
    store.set(realNowAtom, realNow);
  });
  registerTick("sequencer", (realNow) => {
    store.set(tickSequencerAtom, realNow);
  });

  const frame = (realNow: number) => {
    for (const fn of functors.values()) fn(realNow);
    rafHandle = requestAnimationFrame(frame);
  };
  rafHandle = requestAnimationFrame(frame);
}

export function stopTickLoop(): void {
  if (!running) return;
  running = false;
  cancelAnimationFrame(rafHandle);
  functors.clear();
}
