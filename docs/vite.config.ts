import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// The docs site reads the packages straight from source, so there is nothing to build first.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: '@legendui/react/styles.css', replacement: path('../packages/react/src/styles.css') },
      { find: '@legendui/react', replacement: path('../packages/react/src/index.ts') },
      { find: '@legendui/core/legend.css', replacement: path('../packages/core/legend.css') },
      { find: '@legendui/core/tokens', replacement: path('../packages/core/tokens.ts') },
    ],
  },
  server: { fs: { allow: [path('..')] } },
});
