import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        rewrite: path => path.slice('/api'.length),
      },
    },
  },
  plugins: [VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon-192.png', 'icon-512.png'],
    manifest: {
      id: './',
      name: 'SIGI · Gestión institucional',
      short_name: 'SIGI',
      lang: 'es-MX',
      start_url: './',
      display: 'standalone',
      theme_color: '#172945',
      background_color: '#f3f6fb',
      icons: [192, 512].map(size => ({ src: 'icon-' + size + '.png', sizes: size + 'x' + size, type: 'image/png' })),
    },
    workbox: { navigateFallback: 'index.html', globPatterns: ['**/*.{js,css,html,png,webmanifest}'] },
  })],
});
