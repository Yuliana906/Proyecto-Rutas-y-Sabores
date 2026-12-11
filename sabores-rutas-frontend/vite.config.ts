import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  envDir: process.env.SANTUARIO_SKIP_DOTENV === '1' ? false : undefined,
  plugins: [react()],
})
