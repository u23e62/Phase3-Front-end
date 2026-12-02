import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The production build goes straight into ../site so that serve.cjs and
// "Open Frontend.cmd" keep working exactly as before.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: '../site', emptyOutDir: true },
});
