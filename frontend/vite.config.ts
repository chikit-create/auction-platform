import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, proxy API and uploaded images to the backend so the frontend can use
// relative URLs (no CORS handling needed in the browser).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:4000', changeOrigin: true },
    },
  },
});
