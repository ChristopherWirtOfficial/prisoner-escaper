import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider as JotaiProvider } from "jotai";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./theme";
import { App } from "./App";

declare const __BUILD_NONCE__: string;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).__BUILD_NONCE__ = typeof __BUILD_NONCE__ === "string" ? __BUILD_NONCE__ : "dev";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("#root not found");

createRoot(rootEl).render(
  <StrictMode>
    <JotaiProvider>
      <ChakraProvider value={system}>
        <App />
      </ChakraProvider>
    </JotaiProvider>
  </StrictMode>,
);
