import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiDevPlugin } from './src/server/devMiddleware';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), apiDevPlugin()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
