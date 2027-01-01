import { defineConfig } from 'vite'
import path from 'node:path'

export default defineConfig({
  base: './',
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, 'src/styles/font.css'),
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.names.includes('font.css') ? 'font.css' : 'assets/[name]-[hash][extname]',
      },
    },
  },
})
