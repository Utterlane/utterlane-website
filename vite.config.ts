import { defineConfig } from 'vite';

// Relative assets keep the same artifact usable under /utterlane-website/, a renamed
// repository, or a custom Pages domain without rebuilding the site's content.
export default defineConfig({ base: './' });
