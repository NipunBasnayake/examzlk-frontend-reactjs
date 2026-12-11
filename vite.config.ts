import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const isTest = mode === 'test' || process.env.VITEST === 'true';
  return {
    plugins: [react(), ...(isTest ? [] : [tailwindcss()])],
    server: { port: 5173 },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.ts', css: false },
  };
});
