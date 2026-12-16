import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    outDir: '..',
    emptyOutDir: false,
    minify: true,
    lib: {
      entry: './src/entry.tsx',
      name: 'EDMORLiquidAsciiPro',
      formats: ['iife'],
      fileName: () => 'edmor-liquid-ascii-pro.js',
      cssFileName: 'edmor-liquid-ascii-pro'
    }
  }
});
