import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': process.env.TAI_LIEU_HAY_API_TARGET || 'http://127.0.0.1:8080' },
    fs: {
      allow: ['./', '../assets/', '../styles.css'].map((path) => fileURLToPath(new URL(path, import.meta.url))),
    },
  },
});
