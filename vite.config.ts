import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  // Empty prefix loads .env files and host variables (e.g. Vercel) without needing a VITE_ prefix.
  // Only the Google Analytics Measurement ID (public by design) is passed to the browser bundle.
  const env = loadEnv(mode, process.cwd(), '')
  const gaMeasurementId = env.GA_MEASUREMENT_ID || env.VITE_GA_MEASUREMENT_ID || ''

  return {
    plugins: [react()],
    define: {
      __GA_MEASUREMENT_ID__: JSON.stringify(gaMeasurementId),
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: path.resolve(__dirname, 'server/www'),
    },
  }
})
