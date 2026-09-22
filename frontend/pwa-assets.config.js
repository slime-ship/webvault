import { defineConfig } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },

  preset: {
    // ─────────────────────────────────────────────
    // Standard icons (any purpose)
    // Zero padding → logo fills the entire square
    // ─────────────────────────────────────────────
    transparent: {
      sizes: [64, 192, 512],
      favicons: [[48, 'favicon.ico']],
      padding: 0,
    },

    // ─────────────────────────────────────────────
    // Maskable icon (Android adaptive icon)
    // 15% padding leaves room for OS clipping
    // ─────────────────────────────────────────────
    maskable: {
      sizes: [512],
      padding: 0.15,
    },

    // ─────────────────────────────────────────────
    // Apple touch icon (iOS home screen)
    // Zero padding → edge-to-edge
    // ─────────────────────────────────────────────
    apple: {
      sizes: [180],
      padding: 0,
    },
  },

  // ─────────────────────────────────────────────
  // SOURCE IMAGE
  // This is what the generator reads to produce all icons above.
  // Path is relative to the frontend/ folder.
  // ─────────────────────────────────────────────
  images: ['public/logo.svg'],
})
