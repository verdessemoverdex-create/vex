import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento, o Vite (porta 5173) repassa /api e /ws pro servidor (porta 3000).
export default defineConfig({
  // caminhos relativos: o app funciona em qualquer endereço (servidor próprio ou página de teste)
  base: './',
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': 'http://localhost:3000',
      '/ws': { target: 'ws://localhost:3000', ws: true },
    },
  },
  build: { chunkSizeWarningLimit: 900 },
});
