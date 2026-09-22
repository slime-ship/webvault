import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ═══════════════════════════════════════════════════════════════
// VITE CONFIG — WebVault
// ═══════════════════════════════════════════════════════════════
//
// PWA DISABLED as of 2026-09-22.
//
// Reason: Service worker was causing a 60-second blank-page crash
// in production. Root cause:
//   1. SW aggressively cached the app shell
//   2. api.js hard-navigated on 401 via window.location.href
//   3. SW served a stale shell that mismatched the running JS
//   4. React crashed silently, page went blank
//
// Once the app is stable and the following are true:
//   ✅ No window.location.href anywhere in interceptors
//   ✅ No hard navigations triggered by auth failures
//   ✅ ErrorBoundary wraps the app root
//
// Then we can re-enable PWA with a hardened config:
//   - selfDestroying: true (kills old SW on next load)
//   - No API caching in workbox runtimeCaching
//   - navigateFallbackDenylist: [/^\/api\//] so SW never
//     intercepts backend calls
//
// To re-enable, restore the VitePWA block below and re-add the
// import at the top of this file.
//
// ─────────────────────────────────────────────────────────────
// import { VitePWA } from 'vite-plugin-pwa'
//
// VitePWA({
//   registerType: 'autoUpdate',
//   selfDestroying: true,
//   includeAssets: [
//     'favicon.svg',
//     'favicon.ico',
//     'apple-touch-icon-180x180.png',
//   ],
//   manifest: {
//     name: 'WebVault',
//     short_name: 'WebVault',
//     description:
//       'Buy, rent, or pay in installments for fully-built websites.',
//     theme_color: '#0f172a',
//     background_color: '#020617',
//     display: 'standalone',
//     orientation: 'portrait',
//     scope: '/',
//     start_url: '/',
//     icons: [
//       { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
//       { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
//       {
//         src: '/maskable-icon-512x512.png',
//         sizes: '512x512',
//         type: 'image/png',
//         purpose: 'maskable',
//       },
//     ],
//   },
//   workbox: {
//     globPatterns: ['**/*.{js,css,html,svg,png,ico,webp}'],
//     navigateFallbackDenylist: [/^\/api\//],
//     runtimeCaching: [
//       {
//         urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
//         handler: 'CacheFirst',
//         options: {
//           cacheName: 'media-cache',
//           expiration: {
//             maxEntries: 200,
//             maxAgeSeconds: 60 * 60 * 24 * 30,
//           },
//         },
//       },
//     ],
//   },
//   devOptions: { enabled: false },
// }),
// ═══════════════════════════════════════════════════════════════

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
