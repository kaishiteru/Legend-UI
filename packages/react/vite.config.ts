import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// One ES module. React and the icons stay external: they are peer dependencies, never bundled.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', '@phosphor-icons/react'] },
  },
});
