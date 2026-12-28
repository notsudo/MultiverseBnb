import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tests run west of UTC, where booking dates used to slip a day.
if (process.env.VITEST) process.env.TZ = "America/Chicago";

export default defineConfig({
  plugins: [react()],
  // The Express server serves frontend/build in production.
  // No inlined fonts: the Content Security Policy only allows font files from self.
  build: { outDir: "build", assetsInlineLimit: 0 },
  server: { port: 3000, proxy: { "/api": "http://localhost:8000" } },
  test: { environment: "jsdom", globals: true },
});
