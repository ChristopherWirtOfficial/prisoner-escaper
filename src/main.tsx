import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createStore, Provider as JotaiProvider } from "jotai";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./theme";
import { App } from "./App";
import { hydrate, subscribePersist } from "./state/persist";
import { startTickLoop } from "./tick/loop";

declare const __BUILD_NONCE__: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).__BUILD_NONCE__ =
  typeof __BUILD_NONCE__ === "string" ? __BUILD_NONCE__ : "dev";

const store = createStore();
hydrate(store);
subscribePersist(store);
startTickLoop(store);

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root not found");

createRoot(rootEl).render(
  <StrictMode>
    <JotaiProvider store={store}>
      <ChakraProvider value={system}>
        <App />
      </ChakraProvider>
    </JotaiProvider>
  </StrictMode>,
);
