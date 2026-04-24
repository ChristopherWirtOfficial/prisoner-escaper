import { useAtomValue } from "jotai";
import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { dayNumberAtom, dayStatusAtom, energyAtom, MAX_ENERGY, positionAtom } from "../state/day";

function EnergyBar() {
  const energy = useAtomValue(energyAtom);
  const status = useAtomValue(dayStatusAtom);
  const pct = Math.max(0, Math.min(1, energy / MAX_ENERGY));
  const dead = status === "ended" && energy === 0;
  const fill = dead ? "#6b2b2b" : "#e9b949";

  return (
    <VStack align="stretch" gap={1} minW="220px">
      <HStack justify="space-between">
        <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em">
          ENERGY
        </Text>
        <Text color={dead ? "accent.warn" : "ink.hi"} fontFamily="mono" fontSize="xs">
          {energy} / {MAX_ENERGY}
        </Text>
      </HStack>
      <Box bg="bg.2" borderRadius="sm" h="8px" overflow="hidden" borderWidth="1px" borderColor="tile.edge">
        <Box h="100%" w={`${pct * 100}%`} bg={fill} transition="width 160ms ease-out" />
      </Box>
    </VStack>
  );
}

export function HUD() {
  const day = useAtomValue(dayNumberAtom);
  const status = useAtomValue(dayStatusAtom);
  const pos = useAtomValue(positionAtom);

  return (
    <Flex
      align="center"
      justify="space-between"
      px={4}
      py={3}
      bg="surface.panel"
      borderRadius="md"
      borderWidth="1px"
      borderColor="tile.edge"
      gap={6}
    >
      <HStack gap={6}>
        <VStack align="start" gap={0}>
          <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em">
            DAY
          </Text>
          <Text color="ink.hi" fontFamily="mono" fontSize="lg" fontWeight="bold">
            {String(day).padStart(3, "0")}
          </Text>
        </VStack>
        <VStack align="start" gap={0}>
          <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em">
            POS
          </Text>
          <Text color="ink.hi" fontFamily="mono" fontSize="lg">
            {pos.x},{pos.y}
          </Text>
        </VStack>
        <VStack align="start" gap={0}>
          <Text color="ink.mid" fontFamily="mono" fontSize="xs" letterSpacing="0.1em">
            STATUS
          </Text>
          <Text
            color={status === "ended" ? "accent.warn" : "accent.ok"}
            fontFamily="mono"
            fontSize="lg"
          >
            {status === "ended" ? "ended" : "alive"}
          </Text>
        </VStack>
      </HStack>
      <EnergyBar />
    </Flex>
  );
}
