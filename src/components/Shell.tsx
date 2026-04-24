import { Box, Flex, Grid, GridItem, Heading, Text } from "@chakra-ui/react";
import { GridView } from "./GridView";
import { HUD } from "./HUD";
import { Sequencer } from "./Sequencer";
import { DayTransition } from "./DayTransition";
import { useKeyboardInput } from "../hooks/useKeyboardInput";

declare const globalThis: { __BUILD_NONCE__?: string } & typeof window;

export function Shell() {
  useKeyboardInput();
  const nonce = (globalThis as { __BUILD_NONCE__?: string }).__BUILD_NONCE__ ?? "dev";

  return (
    <Flex direction="column" minH="100dvh" bg="surface.app" color="ink.hi" p={4} gap={4}>
      <Flex justify="space-between" align="baseline">
        <Heading size="lg" letterSpacing="0.25em" color="player.solid" fontFamily="mono">
          PRISONER ESCAPER
        </Heading>
        <Text color="ink.lo" fontFamily="mono" fontSize="xs">
          v0 &middot; rev {nonce}
        </Text>
      </Flex>

      <Grid templateColumns={{ base: "1fr", lg: "auto 1fr" }} gap={4}>
        <GridItem>
          <Flex direction="column" gap={3}>
            <HUD />
            <Box>
              <GridView />
            </Box>
          </Flex>
        </GridItem>
        <GridItem>
          <Flex direction="column" gap={3} minW="320px" maxW="560px">
            <Sequencer />
            <Box
              bg="surface.panel"
              borderRadius="md"
              borderWidth="1px"
              borderColor="tile.edge"
              p={3}
            >
              <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em" mb={2}>
                HOW TO PLAY
              </Text>
              <Text color="ink.mid" fontFamily="mono" fontSize="xs" lineHeight="1.7">
                1. Queue actions with <b>WASD</b> (move) and <b>L</b> (look). <b>Backspace</b> removes the last.<br />
                2. <b>Enter</b> runs the program. <b>Space</b> steps one brick when paused, or pauses when playing.<br />
                3. Moving onto a tile costs energy; moving is cheaper on tiles you know.<br />
                4. Looking reveals your tile and its neighbors.<br />
                5. Energy runs out &rarr; day ends. Familiarity and your program persist.
              </Text>
            </Box>
          </Flex>
        </GridItem>
      </Grid>

      <DayTransition />
    </Flex>
  );
}
