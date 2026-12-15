import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE is set to '/<repo>/' for GitHub Pages builds; defaults to '/' elsewhere.
export default defineConfig({ base: process.env.VITE_BASE ?? '/', plugins: [react()] })
