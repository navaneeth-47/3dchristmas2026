import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths so the build works from any folder or host.
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // Keep every clay picture as its own cacheable file, never inlined into the scripts.
    assetsInlineLimit: (file) => (file.includes('/assets/clay/') ? false : undefined),
  },
})
