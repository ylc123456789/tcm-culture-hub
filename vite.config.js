import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import Inspect from 'vite-plugin-inspect' // 引入 vite-plugin-inspect

export default defineConfig({
  base: '/static/', // 👈 重点：告诉 Vite 所有资源路径以 /static/ 开始
  build: {
    outDir: '../smartsanitation_backend/static', // 👈 把打包输出的文件放到 Flask 的 static 目录中
    emptyOutDir: true
  },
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
