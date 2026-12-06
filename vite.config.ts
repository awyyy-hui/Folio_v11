import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'motion/react', 'lucide-react'],
    },
    build: {
      // The dictionary JSON (~700KB, synchronously imported) dominates the
      // bundle, so the default 500KB warning would fire on every build.
      // 1000KB keeps the warning meaningful without hiding real regressions.
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // Stable vendor chunk: framework + animation + icons change far
          // less often than app code, so they stay cacheable across deploys.
          // The dictionary JSON is deliberately NOT split out here — it is
          // still synchronously imported (see wordbooks.ts); splitting it
          // needs the "index table" refactor, not a manualChunks entry.
          manualChunks: (id) => {
            if (
              id.includes('node_modules/react-dom') ||
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/motion/') ||
              id.includes('node_modules/lucide-react')
            ) {
              return 'vendor';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      allowedHosts: true as const,
    },
  };
});
