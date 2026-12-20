import { defineConfig } from 'vite';

export default defineConfig({
  // public/ is the default publicDir — Vite copies it as-is to dist/
  // so assets/, images, videos, music all land at the root of dist/
  publicDir: 'public',
  build: {
    outDir: 'dist',
    // Don't inline small assets as base64 — keeps asset paths predictable
    assetsInlineLimit: 0,
  },
});
