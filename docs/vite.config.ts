import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// The docs site reads the packages straight from source, so there is nothing to build first.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@legend-ui/react/styles.css', replacement: path('../packages/react/src/styles.css') },
      { find: '@legend-ui/react', replacement: path('../packages/react/src/index.ts') },
      { find: '@legend-ui/core/legend.css', replacement: path('../packages/core/legend.css') },
      { find: '@legend-ui/core/tokens', replacement: path('../packages/core/tokens.ts') },
    ],
  },
  server: { fs: { allow: [path('..')] } },
});
