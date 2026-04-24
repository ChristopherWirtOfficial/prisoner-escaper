import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Switch,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  FiPlay,
  FiPause,
  FiSkipForward,
  FiTrash2,
  FiRotateCcw,
  FiArrowUp,
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiEye,
} from "react-icons/fi";
import {
  clearSequenceAtom,
  cursorAtom,
  enqueueBrickAtom,
  isRunnableAtom,
  pauseAtom,
  pauseOnEndAtom,
  playAtom,
  playingAtom,
  popBrickAtom,
  sequenceAtom,
  startNewDayAtom,
  stepAtom,
  togglePauseOnEndAtom,
  type Brick,
} from "../state/sequencer";
import type { Dir } from "../state/grid";

const BRICK_W = 44;
const BRICK_H = 44;

function brickLabel(b: Brick): { icon: React.ReactNode; tint: string } {
  if (b.kind === "look") return { icon: <FiEye />, tint: "#a9b0b8" };
  const mapping: Record<Dir, React.ReactNode> = {
    N: <FiArrowUp />,
    S: <FiArrowDown />,
    E: <FiArrowRight />,
    W: <FiArrowLeft />,
  };
  return { icon: mapping[b.dir], tint: "#e9b949" };
}

function BrickChip({
  brick,
  index,
  cursor,
  playing,
}: {
  brick: Brick;
  index: number;
  cursor: number;
  playing: boolean;
}) {
  const { icon, tint } = brickLabel(brick);
  const isCurrent = index === cursor;
  const isPast = index < cursor;

  const border = isCurrent
    ? "#e9b949"
    : isPast
      ? "rgba(80, 88, 98, 0.8)"
      : "rgba(120, 130, 145, 0.5)";
  const opacity = isPast ? 0.45 : 1;
  const bg = isCurrent ? "rgba(233, 185, 73, 0.14)" : "surface.raised";
  const glow = isCurrent && playing ? "0 0 10px rgba(233, 185, 73, 0.55)" : "none";

  return (
    <Flex
      w={`${BRICK_W}px`}
      h={`${BRICK_H}px`}
      align="center"
      justify="center"
      borderRadius="sm"
      borderWidth="1px"
      borderColor={border}
      bg={bg}
      color={tint}
      opacity={opacity}
      boxShadow={glow}
      transition="box-shadow 160ms ease-out, opacity 160ms ease-out"
      fontSize="lg"
    >
      {icon}
    </Flex>
  );
}

export function Sequencer() {
  const [sequence] = useAtom(sequenceAtom);
  const cursor = useAtomValue(cursorAtom);
  const playing = useAtomValue(playingAtom);
  const runnable = useAtomValue(isRunnableAtom);
  const pauseOnEnd = useAtomValue(pauseOnEndAtom);

  const play = useSetAtom(playAtom);
  const pause = useSetAtom(pauseAtom);
  const stepOne = useSetAtom(stepAtom);
  const clearSeq = useSetAtom(clearSequenceAtom);
  const popBrick = useSetAtom(popBrickAtom);
  const newDay = useSetAtom(startNewDayAtom);
  const togglePoE = useSetAtom(togglePauseOnEndAtom);
  const enqueue = useSetAtom(enqueueBrickAtom);

  const canPlay = sequence.length > 0 && !playing;
  const canStep = runnable && !playing;
  const canEdit = !playing;

  return (
    <VStack align="stretch" gap={3} w="100%">
      <Box
        bg="surface.panel"
        borderRadius="md"
        borderWidth="1px"
        borderColor="tile.edge"
        p={3}
      >
        <HStack justify="space-between" mb={2}>
          <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em">
            PROGRAM  &mdash;  {sequence.length} {sequence.length === 1 ? "brick" : "bricks"}
          </Text>
          <Text color="ink.lo" fontFamily="mono" fontSize="xs">
            cursor {cursor}
          </Text>
        </HStack>
        <Flex gap={1} wrap="wrap" minH={`${BRICK_H + 8}px`} align="center">
          {sequence.length === 0 ? (
            <Text color="ink.lo" fontFamily="mono" fontSize="xs" px={2}>
              empty &mdash; press WASD to queue moves, L to queue a look
            </Text>
          ) : (
            sequence.map((b, i) => (
              <BrickChip key={i} brick={b} index={i} cursor={cursor} playing={playing} />
            ))
          )}
        </Flex>
      </Box>

      <HStack gap={2}>
        {playing ? (
          <Button
            onClick={() => pause()}
            colorPalette="yellow"
            variant="solid"
            size="sm"
          >
            <FiPause /> Pause
          </Button>
        ) : (
          <Button
            onClick={() => play()}
            colorPalette="yellow"
            variant="solid"
            size="sm"
            disabled={!canPlay}
          >
            <FiPlay /> Play
          </Button>
        )}
        <Button onClick={() => stepOne()} variant="outline" size="sm" disabled={!canStep}>
          <FiSkipForward /> Step
        </Button>
        <Button onClick={() => newDay()} variant="ghost" size="sm" disabled={playing}>
          <FiRotateCcw /> New Day
        </Button>
        <Box flex="1" />
        <IconButton
          aria-label="Remove last brick"
          onClick={() => popBrick()}
          variant="ghost"
          size="sm"
          disabled={!canEdit || sequence.length === 0}
        >
          <FiRotateCcw style={{ transform: "scaleX(-1)" }} />
        </IconButton>
        <IconButton
          aria-label="Clear program"
          onClick={() => clearSeq()}
          variant="ghost"
          size="sm"
          disabled={!canEdit || sequence.length === 0}
        >
          <FiTrash2 />
        </IconButton>
      </HStack>

      <HStack gap={3} justify="space-between">
        <HStack gap={1}>
          <Button
            onClick={() => enqueue({ kind: "move", dir: "N" })}
            size="sm"
            variant="outline"
            disabled={!canEdit}
          >
            <FiArrowUp /> W
          </Button>
          <Button
            onClick={() => enqueue({ kind: "move", dir: "W" })}
            size="sm"
            variant="outline"
            disabled={!canEdit}
          >
            <FiArrowLeft /> A
          </Button>
          <Button
            onClick={() => enqueue({ kind: "move", dir: "S" })}
            size="sm"
            variant="outline"
            disabled={!canEdit}
          >
            <FiArrowDown /> S
          </Button>
          <Button
            onClick={() => enqueue({ kind: "move", dir: "E" })}
            size="sm"
            variant="outline"
            disabled={!canEdit}
          >
            <FiArrowRight /> D
          </Button>
          <Button
            onClick={() => enqueue({ kind: "look" })}
            size="sm"
            variant="outline"
            disabled={!canEdit}
          >
            <FiEye /> L
          </Button>
        </HStack>
        <Switch.Root
          checked={pauseOnEnd}
          onCheckedChange={() => togglePoE()}
          size="sm"
        >
          <Switch.HiddenInput />
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Label>
            <Text color="ink.mid" fontFamily="mono" fontSize="xs">
              {pauseOnEnd ? "pause on end" : "restart on end"}
            </Text>
          </Switch.Label>
        </Switch.Root>
      </HStack>
    </VStack>
  );
}
