import { defineConfig } from "vite";

export default defineConfig({
  base: "/<repo-name>/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
