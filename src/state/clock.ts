// Real-time clock atom. Updated by the tick loop at ~60Hz.
// All animations derive from (realNow - someEventTimestamp).
// No virtualNow yet — sequencer advances on elapsed real time, not simulated time.
import { atom } from "jotai";

export const realNowAtom = atom<number>(performance.now());
