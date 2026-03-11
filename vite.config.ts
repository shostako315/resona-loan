import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE_URL を設定すると GitHub Pages 用のベースパスになる
// 例: VITE_BASE_URL=/resona-loan-static/ npm run build
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_URL ?? '/',
  server: {
    port: 5174,
  },
})
