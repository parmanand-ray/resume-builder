// Vite config — dev me /api requests backend pe proxy hoti hain (CORS ki tension nahi).
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Backend ka local URL (default server port 3000)
        "/api": { target: env.VITE_API_PROXY || "http://localhost:3000", changeOrigin: true },
      },
    },
    build: {
      chunkSizeWarningLimit: 1200,
    },
  };
});
