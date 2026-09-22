import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'favicon.ico',
        'favicon.svg',
        'apple-touch-icon-180x180.png',
      ],

      manifest: {
        name: 'WebVault',
        short_name: 'WebVault',
        description:
          'Buy, rent, or pay in installments for fully-built websites.',
        theme_color: '#0f172a',
        background_color: '#020617',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        categories: ['business', 'developer', 'shopping'],
        icons: [
          {
            src: 'pwa-64x64.png',
            sizes: '64x64',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },

      workbox: {
        // ⚠️ CRITICAL — Do NOT cache API responses.
        // The old SW cached /api/* which served stale data and
        // caused the 60-second blank-page crash. We removed it.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff2}'],

        // Never serve the SPA shell for API / admin / media paths
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/admin\//,
          /^\/media\//,
        ],

        // Explicitly empty — no runtime caching at all
        runtimeCaching: [],

        // Remove stale precache entries on update
        cleanupOutdatedCaches: true,

        // Update applies on next page reload (not mid-session)
        skipWaiting: false,
        clientsClaim: false,
      },

      devOptions: {
        enabled: false,
      },
    }),
  ],
})
