import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

const externalPackages = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  '@williamdann/chess-state',
  '@williamdann/chess-board',
  'chessops',
]

function isExternal(id: string): boolean {
  if (id.endsWith('.css')) return false
  return externalPackages.some((pkg) => id === pkg || id.startsWith(`${pkg}/`))
}

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rollupOptions: {
      external: isExternal,
    },
  },
})
