import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Relative assets keep the same artifact usable under /utterlane-website/, a
// renamed repository, or a custom Pages domain without rebuilding the content.
// Both HTML entry points are emitted; the download page is reachable at
// /download/ on the custom domain and at /<repo>/download/ on a project path.
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        download: resolve(process.cwd(), 'download/index.html'),
      },
    },
  },
});
