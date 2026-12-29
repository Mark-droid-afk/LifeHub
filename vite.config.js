import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({ plugins: [react(), VitePWA({
  registerType: 'autoUpdate',
  workbox: { importScripts: ['push-sw.js'], maximumFileSizeToCacheInBytes: 5000000, globPatterns: ['**/*.{js,css,html,png,woff2}'] },
  manifest: { name: 'LifeHub', short_name: 'LifeHub', display: 'standalone', shortcuts: [{ name: 'Quick add', url: '/?go=funds' }, { name: 'Add task', url: '/?go=task' }], start_url: '/',
    background_color: '#EFF7EC', theme_color: '#1F3D2B',
    icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }
})] })
