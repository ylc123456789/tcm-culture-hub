import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Inspect from 'vite-plugin-inspect' // 引入 vite-plugin-inspect

export default defineConfig({
  base: '/static/',  // 设置打包输出的基础路径
  plugins: [
    vue(),
    vueDevTools(),
    Inspect(), // 启用 Vite Inspect 插件
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000', // 将所有以 /api 开头的请求代理到 Flask 后端
    },
  },
})
