import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import maju_chat from './api/maju-chat.js'
import filosofo_noticias from './api/filosofo-noticias.js'
import { Agent } from 'node:https'
import tls from 'node:tls'

const backend_agent = new Agent({
  ca: [
    ...(tls.getCACertificates?.('default') ?? tls.rootCertificates),
    ...(tls.getCACertificates?.('system') ?? []),
  ],
})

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
        const search_env = loadEnv(mode, server.config.root, 'SERPAPI_')
        if (!process.env.SERPAPI_API_KEY && search_env.SERPAPI_API_KEY) {
          process.env.SERPAPI_API_KEY = search_env.SERPAPI_API_KEY
        }
        server.middlewares.use('/api/filosofo-noticias', filosofo_noticias)
      },
    },
  ],
  server: {
    proxy: {
      '^/api/usuarios(?:/login)?/?(?:\\?|$)': {
        target: 'https://filodevs-backend.onrender.com',
        changeOrigin: true,
        agent: backend_agent,
      },
      '^/api/(noticias|filosofos|obras)(?:/|\\?|$)': {
        target: 'https://filodevs-backend.onrender.com',
        changeOrigin: true,
        agent: backend_agent,
      },
    },
  },
}))

