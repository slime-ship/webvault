import { defineConfig } from '@vite-pwa/assets-generator/config'

export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: {
    // Regular icons (any purpose) — NO padding, full bleed
    transparent: {
      sizes: [64, 192, 512],
      favicons: [[48, 'favicon.ico']],
      padding: 0,              // ← 0% padding = fills entire space
      resizeOptions: {
        fit: 'contain',
        background: '#0f172a',
      },
    },
    // Maskable icon — some padding for the OS "safe zone"
    maskable: {
      sizes: [512],
      padding: 0.15,           // ← 15% (OS clips outer 20%)
      resizeOptions: {
        fit: 'contain',
        background: '#0f172a',
      },
    },
    // Apple touch icon — NO padding
    apple: {
      sizes: [180],
      padding: 0,              // ← 0% padding
      resizeOptions: {
        fit: 'contain',
        background: '#0f172a',
      },
    },
  },
})
