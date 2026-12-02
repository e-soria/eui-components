import { defineConfig, type Plugin } from 'vitest/config'

// La CLI aplana shared/ y preact/ en una sola carpeta: un import relativo de preact/ que no existe
// ahí (ej. `../utils/cn`) se busca en shared/, igual que quedará en el proyecto.
const sharedFallback = (): Plugin => ({
  name: 'eui-shared-fallback',
  enforce: 'pre',
  async resolveId(source, importer) {
    const normalizedImporter = importer?.replaceAll('\\', '/')
    if (!normalizedImporter?.includes('/registry/preact/') || !source.startsWith('.')) return null
    const own = await this.resolve(source, importer, { skipSelf: true })
    if (own) return own
    return this.resolve(source, normalizedImporter.replace('/registry/preact/', '/registry/shared/'), { skipSelf: true })
  },
})

export default defineConfig({
  plugins: [sharedFallback()],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  test: {
    environment: 'jsdom',
    include: ['tests/preact/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/preact/setup.ts'],
  },
})
