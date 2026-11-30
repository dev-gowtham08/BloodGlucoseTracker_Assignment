import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/auth': process.env.API_PROXY_TARGET || 'http://localhost:3000',
      '/readings': process.env.API_PROXY_TARGET || 'http://localhost:3000',
      '/reports': process.env.API_PROXY_TARGET || 'http://localhost:3000',
    },
  },
});
