import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // MUI + иконите правят бандъла голям – за курсова работа това е нормално
  build: { chunkSizeWarningLimit: 1500 },
  server: {
    port: 5173,
    // Всички заявки към /api се препращат към бекенда (Express на порт 4000).
    // Така браузърът вижда само един адрес и няма CORS проблеми.
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
