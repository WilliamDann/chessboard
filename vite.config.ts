/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

const externalPackages = [
  "react",
  "react-dom",
  "react/jsx-runtime",
  "@fontsource-variable/eb-garamond",
  "@lichess-org/chessground",
  "@williamdann/chess-state",
  "@williamdann/chess-board",
  "@williamdann/chess-ui",
  "@williamdann/chess-comments",
  "chessops",
  "prosemirror-example-setup",
  "prosemirror-gapcursor",
  "prosemirror-markdown",
  "prosemirror-menu",
  "prosemirror-model",
  "prosemirror-state",
  "prosemirror-view",
];

function isExternal(id: string): boolean {
  if (id.endsWith(".css")) return false;
  return externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`));
}

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, "src/index.ts"),
      formats: ["es"],
      fileName: "chessboard",
      cssFileName: "style",
    },
    rollupOptions: {
      external: isExternal,
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["packages/*/src/**/*.{test,spec}.{ts,tsx}"],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path.join(import.meta.dirname, ".storybook") }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
