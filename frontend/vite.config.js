import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: {
    port: 5173,
    host: true,
    // Forward API calls to the Python backend during development
    proxy: { "/api": "http://localhost:5000" },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
