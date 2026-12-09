import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite-plus";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    // Keep HTML/CSS filenames stable and cache-friendly on GitHub Pages.
    assetsDir: "assets",
    cssMinify: true,
    minify: "oxc",
    reportCompressedSize: false,
    chunkSizeWarningLimit: 512,
  },
  lint: {
    ignorePatterns: ["dist/**"],
  },
  fmt: {
    ignorePatterns: ["dist/**"],
  },
});
