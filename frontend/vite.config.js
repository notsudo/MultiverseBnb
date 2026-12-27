import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // The Express server serves frontend/build in production.
  build: { outDir: "build" },
  server: { port: 3000, proxy: { "/api": "http://localhost:8000" } },
  test: { environment: "jsdom", globals: true },
});
