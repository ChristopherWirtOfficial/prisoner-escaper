import { Flex, Heading, Text } from "@chakra-ui/react";

export function App() {
  return (
    <Flex
      minH="100dvh"
      bg="surface.app"
      color="ink.hi"
      align="center"
      justify="center"
      direction="column"
      gap={4}
    >
      <Heading size="2xl" letterSpacing="0.2em" color="player.solid">
        PRISONER ESCAPER
      </Heading>
      <Text color="ink.mid" fontFamily="mono" fontSize="sm">
        scaffold online &mdash; day zero
      </Text>
    </Flex>
  );
}
