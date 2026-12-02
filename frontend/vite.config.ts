import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
  ],
  // Em desenvolvimento, VITE_API_URL=/api é encaminhado ao backend NestJS.
  server: {
    proxy: {
      '/api': 'http://localhost:3333',
    },
  },
})
