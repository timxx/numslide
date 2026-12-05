import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages 项目站点部署在 /<repo>/ 下，本地开发则用根路径。
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.VITE_BASE ?? (repo ? `/${repo}/` : '/')

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
})
