import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    lib: {
      entry: resolve(__dirname, 'src/server.ts'),
      formats: ['es'],
      fileName: 'server',
    },
    rollupOptions: {
      external: ['dotenv', 'uuid', 'http', 'cluster', 'os', 'process'],
      output: {
        format: 'es',
        entryFileNames: '[name].js',
      },
    },
    target: 'node18',
    minify: false,
    ssr: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
