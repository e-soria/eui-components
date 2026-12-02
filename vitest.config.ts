import { defineConfig } from 'vitest/config'

export default defineConfig({
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  test: {
    environment: 'jsdom',
    include: ['tests/preact/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/preact/setup.ts'],
  },
})
