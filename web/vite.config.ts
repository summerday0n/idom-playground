import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: "/idom-playground/",
  plugins: [react()],
  optimizeDeps: { exclude: ["pyodide"] },
  worker: { format: "es" },
})
