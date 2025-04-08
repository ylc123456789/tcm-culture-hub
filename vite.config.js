import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Inspect from 'vite-plugin-inspect'

export default defineConfig(({ command }) => ({
  // command === 'serve'（开发）时用 '/'，否则（build）用 '/static/'
  base: command === 'serve' ? '/' : '/static/',
  plugins: [
    vue(),
    vueDevTools(),
    Inspect(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    },
    // （可选）如果你需要更细的 SPA fallback 配置，也可以在这里接入 connect-history-api-fallback
  },
}))
