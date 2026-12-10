import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

function requireHostedApi(mode) {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_')
  let url
  try {
    url = new URL(VITE_API_URL)
  } catch {
    throw new Error('Для сборки на Vercel задайте VITE_API_URL с публичным HTTPS-адресом API.')
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash
    || url.pathname !== '/' || url.hostname === 'localhost' || url.hostname.endsWith('.localhost')
    || url.hostname.startsWith('127.') || url.hostname === '[::1]') {
    throw new Error('VITE_API_URL должен быть публичным HTTPS-адресом API без пути или учётных данных.')
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && process.env.VERCEL === '1') requireHostedApi(mode)
  return {
    plugins: [
      vue(),
      vueDevTools(),
    ],
    test: {
      environment: 'jsdom',
      include: ['src/__tests__/**/*.test.js'],
    },
    build: {
      // three.js для 3D-карты грузится отдельным файлом только на главной
      chunkSizeWarningLimit: 1000,
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
  }
})
