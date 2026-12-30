import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "dial-ui/icons": path.resolve(__dirname, "../../packages/ui/src/icons/index.ts"),
      "dial-ui": path.resolve(__dirname, "../../packages/ui/src/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [path.resolve(__dirname, "../../packages/ui/src/__tests__/setup.ts")],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
