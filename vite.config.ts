import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The MCP server runs separately (npm run dev:mcp, port 8787). In dev the
// browser calls same-origin /api/mcp and Vite proxies it, mirroring the
// production recommendation (same-origin /api/mcp avoids CORS entirely).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api/mcp': 'http://localhost:8787',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        callback: resolve(import.meta.dirname, 'callback.html'),
      },
    },
  },
});
