import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Tudo que começa com /api é repassado ao backend (FastAPI na porta 8000).
    // Assim o navegador acha que frontend e backend são o mesmo site, e o
    // cookie de login funciona sem configuração extra.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
