// Keyboard bindings. Only enqueues bricks while not playing (programs are written
// in pause mode). This is the one external-system subscription useEffect is for.
import { useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import {
  enqueueBrickAtom,
  pauseAtom,
  playAtom,
  playingAtom,
  popBrickAtom,
  stepAtom,
} from "../state/sequencer";
import type { Dir } from "../state/grid";

export function useKeyboardInput(): void {
  const enqueue = useSetAtom(enqueueBrickAtom);
  const pop = useSetAtom(popBrickAtom);
  const stepOne = useSetAtom(stepAtom);
  const play = useSetAtom(playAtom);
  const pause = useSetAtom(pauseAtom);
  const playing = useAtomValue(playingAtom);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // ignore if user is typing in an input
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (playing) {
        // during playback, only Space (pause) is bound
        if (e.code === "Space") {
          e.preventDefault();
          pause();
        }
        return;
      }

      const key = e.key.toLowerCase();
      const dirMap: Record<string, Dir | undefined> = {
        w: "N",
        arrowup: "N",
        s: "S",
        arrowdown: "S",
        a: "W",
        arrowleft: "W",
        d: "E",
        arrowright: "E",
      };
      const dir = dirMap[key];
      if (dir) {
        e.preventDefault();
        enqueue({ kind: "move", dir });
        return;
      }
      if (key === "l") {
        e.preventDefault();
        enqueue({ kind: "look" });
        return;
      }
      if (key === "backspace") {
        e.preventDefault();
        pop();
        return;
      }
      if (key === "enter") {
        e.preventDefault();
        play();
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        stepOne();
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enqueue, pop, stepOne, play, pause, playing]);
}
