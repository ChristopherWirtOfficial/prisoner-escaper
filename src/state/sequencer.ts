// The sequencer: a program (ordered list of bricks) and the engine that runs it.
// A brick is one attempt; blocked attempts still consume the brick slot but no energy.
// "End" = death (dayStatus became "ended") OR cursor reached end-of-sequence.
// pauseOnEnd toggle: true = freeze on end (inspect the death frame).
//                     false = start a new day and keep playing (grind mode).
// Play always auto-starts-new-day if not runnable; step never auto-resets.
import { atom } from "jotai";
import type { Dir } from "./grid";
import { dayStatusAtom, newDayAtom } from "./day";
import { lookAtom, moveAtom, type ActionOutcome } from "./actions";

export type Brick =
  | { kind: "move"; dir: Dir }
  | { kind: "look" };

// Persisted.
export const sequenceAtom = atom<Brick[]>([]);
export const pauseOnEndAtom = atom<boolean>(true);

// Transient.
export const cursorAtom = atom<number>(0);
export const playingAtom = atom<boolean>(false);
export const lastStepAtAtom = atom<number>(0);
export const lastBrickOutcomeAtom = atom<ActionOutcome | null>(null);
export const lastEndAtAtom = atom<number>(0);
export const stepIntervalMsAtom = atom<number>(420);

// "new day" = the one and only reset: position, energy, status, cursor, day++.
// Called when the player explicitly starts a run from scratch, or automatically
// when play is pressed in a not-runnable state, or on restart-on-end.
export const startNewDayAtom = atom(null, (_get, set) => {
  set(newDayAtom);
  set(cursorAtom, 0);
  set(lastBrickOutcomeAtom, null);
});

// Derived: is the current state runnable (would a single brick execute cleanly)?
export const isRunnableAtom = atom((get) => {
  const seq = get(sequenceAtom);
  if (seq.length === 0) return false;
  if (get(dayStatusAtom) === "ended") return false;
  if (get(cursorAtom) >= seq.length) return false;
  return true;
});

// Execute the brick at the current cursor. Returns whether an end condition hit.
// Always advances the cursor (blocked attempts consume the slot with no effort).
const executeOneBrickAtom = atom(null, (get, set): { ended: boolean } => {
  const seq = get(sequenceAtom);
  const cursor = get(cursorAtom);
  if (cursor >= seq.length) return { ended: true };
  const brick = seq[cursor];
  if (!brick) return { ended: true };

  let outcome: ActionOutcome;
  if (brick.kind === "move") outcome = set(moveAtom, brick.dir);
  else outcome = set(lookAtom);

  set(lastBrickOutcomeAtom, outcome);
  set(cursorAtom, cursor + 1);

  const endedByDeath = get(dayStatusAtom) === "ended";
  const endedBySequence = cursor + 1 >= seq.length;
  return { ended: endedByDeath || endedBySequence };
});

// The tick-loop entry point. Drives playback pacing.
// Called every frame with realNow; decides whether to execute a brick.
export const tickSequencerAtom = atom(null, (get, set, realNow: number) => {
  if (!get(playingAtom)) return;
  const interval = get(stepIntervalMsAtom);
  const last = get(lastStepAtAtom);
  if (realNow - last < interval) return;

  set(lastStepAtAtom, realNow);
  const { ended } = set(executeOneBrickAtom);

  if (ended) {
    set(lastEndAtAtom, realNow);
    if (get(pauseOnEndAtom)) {
      set(playingAtom, false);
    } else {
      // restart-on-end: wrap immediately and keep playing
      set(startNewDayAtom);
      set(lastStepAtAtom, realNow);
    }
  }
});

// User actions.

export const playAtom = atom(null, (get, set) => {
  const seq = get(sequenceAtom);
  if (seq.length === 0) return;
  if (!get(isRunnableAtom)) {
    set(startNewDayAtom);
  }
  // fire the first brick after a short beat, not immediately — gives the user
  // a visible "starting" moment and avoids a frame-tear feeling.
  set(lastStepAtAtom, performance.now());
  set(playingAtom, true);
});

export const pauseAtom = atom(null, (_get, set) => {
  set(playingAtom, false);
});

// Step: advance exactly one brick. Never auto-resets. End conditions halt.
export const stepAtom = atom(null, (get, set) => {
  if (!get(isRunnableAtom)) return;
  set(playingAtom, false);
  const { ended } = set(executeOneBrickAtom);
  if (ended) set(lastEndAtAtom, performance.now());
});

export const enqueueBrickAtom = atom(null, (get, set, brick: Brick) => {
  if (get(playingAtom)) return; // programs are written while paused
  set(sequenceAtom, [...get(sequenceAtom), brick]);
});

export const popBrickAtom = atom(null, (get, set) => {
  if (get(playingAtom)) return;
  const seq = get(sequenceAtom);
  if (seq.length === 0) return;
  set(sequenceAtom, seq.slice(0, -1));
  // keep cursor in bounds
  const cursor = get(cursorAtom);
  if (cursor > seq.length - 1) set(cursorAtom, Math.max(0, seq.length - 1));
});

export const clearSequenceAtom = atom(null, (get, set) => {
  if (get(playingAtom)) return;
  set(sequenceAtom, []);
  set(cursorAtom, 0);
  set(lastBrickOutcomeAtom, null);
});

export const togglePauseOnEndAtom = atom(null, (get, set) => {
  set(pauseOnEndAtom, !get(pauseOnEndAtom));
});
