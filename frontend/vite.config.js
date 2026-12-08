import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// 127.0.0.1 (not "localhost"): on Windows "localhost" can resolve to IPv6 (::1)
// while the Python backend listens on IPv4 only.
const BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:5000";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      // Forward API calls to the Python backend during development
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        configure: (proxy) => {
          // Backend not running → answer with a clear JSON error instead of a bare 500.
          proxy.on("error", (_err, _req, res) => {
            if (res.headersSent || typeof res.writeHead !== "function") return;
            res.writeHead(503, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ code: "BACKEND_OFFLINE", message: `Cannot reach the backend server at ${BACKEND}. Start it, then try again.` }));
          });
        },
      },
    },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
