import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react";

// Retro-industrial prison palette. Muted cool base, warm amber for the player/action.
const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        bg: {
          0: { value: "#0b0d10" },
          1: { value: "#111418" },
          2: { value: "#161a1f" },
          3: { value: "#1d2228" },
        },
        ink: {
          hi: { value: "#e6e6e6" },
          mid: { value: "#a9b0b8" },
          lo: { value: "#6a7380" },
          dim: { value: "#3d434b" },
        },
        player: {
          solid: { value: "#e9b949" },
          glow: { value: "#f5d47c" },
          trace: { value: "#6b521e" },
        },
        tile: {
          floor: { value: "#2a3038" },
          wall: { value: "#0f1216" },
          edge: { value: "#3a424c" },
          seen: { value: "#4b5560" },
          fresh: { value: "#7b8a9a" },
        },
        accent: {
          warn: { value: "#c4704b" },
          ok: { value: "#7aa06a" },
        },
      },
      fonts: {
        body: { value: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" },
        mono: { value: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
      },
      radii: {
        sm: { value: "3px" },
        md: { value: "6px" },
      },
    },
    semanticTokens: {
      colors: {
        "surface.app": { value: "{colors.bg.0}" },
        "surface.panel": { value: "{colors.bg.1}" },
        "surface.raised": { value: "{colors.bg.2}" },
        "surface.brick": { value: "{colors.bg.3}" },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
