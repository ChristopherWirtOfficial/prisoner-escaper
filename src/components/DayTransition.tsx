import { useAtomValue } from "jotai";
import { Box, Text } from "@chakra-ui/react";
import { lastDayResetAtAtom } from "../state/day";
import { realNowAtom } from "../state/clock";

const FADE_MS = 700;

// Derivation-based overlay. Opacity = f(realNow - lastDayResetAt).
// No useEffect, no mount-animation — the value is a pure function of timestamps.
export function DayTransition() {
  const lastReset = useAtomValue(lastDayResetAtAtom);
  const realNow = useAtomValue(realNowAtom);

  if (lastReset === 0) return null;
  const age = realNow - lastReset;
  if (age > FADE_MS) return null;

  // Envelope: ramps up 0 -> 0.6 in first 20% of duration, holds, fades out.
  const t = age / FADE_MS;
  let opacity: number;
  if (t < 0.2) opacity = (t / 0.2) * 0.6;
  else if (t < 0.5) opacity = 0.6;
  else opacity = 0.6 * (1 - (t - 0.5) / 0.5);

  return (
    <Box
      position="fixed"
      inset="0"
      bg="#000"
      opacity={opacity}
      pointerEvents="none"
      display="flex"
      alignItems="center"
      justifyContent="center"
      zIndex={50}
    >
      <Text
        color="player.solid"
        fontFamily="mono"
        fontSize="sm"
        letterSpacing="0.3em"
        opacity={t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5}
      >
        NEW DAY
      </Text>
    </Box>
  );
}
