import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Who made the kit, kept at the top of every built file. The PolyForm Shield licence asks for the notice to stay with copies.
export const NOTICE = '/*! Legend UI, created by Kai Ho. Required Notice: Copyright (c) 2026 Kai Ho. PolyForm Shield 1.0.0: https://polyformproject.org/licenses/shield/1.0.0 */';

// One ES module. React and the icons stay external: they are peer dependencies, never bundled.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', '@phosphor-icons/react'],
      output: { banner: NOTICE },
    },
  },
});
