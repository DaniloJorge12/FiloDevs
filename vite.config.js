import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import maju_chat from './api/maju-chat.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'maju-chat',
      configureServer(server) {
        const env = loadEnv(mode, server.config.root, 'MAJU_')
        if (!process.env.MAJU_API_KEY && env.MAJU_API_KEY) {
          process.env.MAJU_API_KEY = env.MAJU_API_KEY
        }
        server.middlewares.use('/api/maju-chat', maju_chat)
      },
    },
  ],
  server: {
    proxy: {
      '/api/noticias': {
        target: 'https://filodevs-backend.onrender.com',
        changeOrigin: true,
      },
    },
  },
}))

