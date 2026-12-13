import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    // Keep the framework and UI library in their own long-lived chunks so a
    // change to app code doesn't force everyone to redownload them.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;

          // MUI/emotion first: they live under @mui and would otherwise be
          // caught by the react matchers, which creates a circular chunk.
          if (id.includes('@mui') || id.includes('@emotion')) {
            return 'vendor-mui';
          }

          // Everything React-adjacent (including react-is and
          // react-transition-group, which MUI imports) goes together, so no
          // chunk ends up importing back into another.
          if (/node_modules[\\/]+(react|react-dom|react-is|scheduler|react-transition-group|use-sync-external-store|prop-types|object-assign)[\\/]/.test(id)) {
            return 'vendor-react';
          }

          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
