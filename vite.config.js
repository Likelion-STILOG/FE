import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 개발 서버 전용: /api 요청을 백엔드로 대신 전달해 CORS를 피해요
    proxy: {
      '/api': {
        target: 'https://be-production-504d09fd.up.railway.app',
        changeOrigin: true,
        configure: proxy => proxy.on('proxyReq', request => request.removeHeader('origin')),
      },
    },
  },
})
