import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Project is served from GitHub Pages under /indiatherapist-futuristic/.
// HashRouter keeps deep links working without server rewrites.
export default defineConfig({
  base: "/indiatherapist-futuristic/",
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 1600,
  },
});
