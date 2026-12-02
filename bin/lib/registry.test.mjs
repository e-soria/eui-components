import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  FRAMEWORKS, createRegistry, collectDependencies, findLibraryFile, normalizeName, packageNameOf, parseConfig,
} from './registry.mjs'

// Registro falso: shared/ + react/ + preact/
function fakeRegistry() {
  const root = mkdtempSync(join(tmpdir(), 'eui-reg-'))
  const file = (p, c = '') => { mkdirSync(join(root, p, '..'), { recursive: true }); writeFileSync(join(root, p), c) }
  file('shared/theme.css', "@import 'tw-animate-css';")
  file('shared/utils/cn.ts', "import { clsx } from 'clsx'\nimport { twMerge } from 'tailwind-merge'")
  file('react/buttons/Button.tsx', "import { useRender } from '@base-ui/react/use-render'\nimport type { ReactNode } from 'react'\nimport { cn } from '../utils/cn'")
  file('react/overlays/AppSheet.tsx', "import { Button } from '../buttons/Button'\n/* import { X } from 'no-es-real' */")
  file('preact/buttons/Button.tsx', "import type { ComponentChildren } from 'preact'\nimport { cn } from '../utils/cn'")
  return root
}

test('FRAMEWORKS', () => assert.deepEqual(FRAMEWORKS, ['react', 'preact']))

test('el árbol une shared y el framework con rutas lógicas', () => {
  const reg = createRegistry(fakeRegistry(), 'react')
  assert.deepEqual(reg.files.sort(), ['buttons/Button.tsx', 'overlays/AppSheet.tsx', 'theme.css', 'utils/cn.ts'])
  assert.match(reg.sourcePathOf('theme.css').replaceAll('\\', '/'), /shared\/theme\.css$/)
  assert.match(reg.sourcePathOf('buttons/Button.tsx').replaceAll('\\', '/'), /react\/buttons\/Button\.tsx$/)
})

test('preact no ve los componentes de react', () => {
  const reg = createRegistry(fakeRegistry(), 'preact')
  assert.deepEqual(reg.files.sort(), ['buttons/Button.tsx', 'theme.css', 'utils/cn.ts'])
})

test('isShared distingue shared de framework', () => {
  const reg = createRegistry(fakeRegistry(), 'react')
  assert.equal(reg.isShared('utils/cn.ts'), true)
  assert.equal(reg.isShared('buttons/Button.tsx'), false)
})

test('framework desconocido', () => assert.throws(() => createRegistry(fakeRegistry(), 'vue'), /Framework «vue» no soportado/))

test('dependencias de react: archivos internos y paquetes, sin react ni comentarios', () => {
  const reg = createRegistry(fakeRegistry(), 'react')
  const { filesToCopy, externalPackages } = collectDependencies(['overlays/AppSheet.tsx'], reg)
  assert.deepEqual([...filesToCopy].sort(), ['buttons/Button.tsx', 'overlays/AppSheet.tsx', 'utils/cn.ts'])
  assert.deepEqual([...externalPackages].sort(), ['@base-ui/react', 'clsx', 'tailwind-merge'])
})

test('dependencias de preact: ignora preact', () => {
  const reg = createRegistry(fakeRegistry(), 'preact')
  const { externalPackages } = collectDependencies(['buttons/Button.tsx'], reg)
  assert.deepEqual([...externalPackages].sort(), ['clsx', 'tailwind-merge'])
})

test('findLibraryFile acepta AppSheet, app-sheet y appsheet', () => {
  const reg = createRegistry(fakeRegistry(), 'react')
  for (const n of ['AppSheet', 'app-sheet', 'appsheet']) assert.equal(findLibraryFile(n, reg.files), 'overlays/AppSheet.tsx')
  assert.equal(findLibraryFile('theme', reg.files), undefined)
})

test('normalizeName y packageNameOf', () => {
  assert.equal(normalizeName('App_Sheet x'), 'appsheetx')
  assert.equal(packageNameOf('@base-ui/react/dialog'), '@base-ui/react')
  assert.equal(packageNameOf('lucide-react'), 'lucide-react')
})

test('parseConfig: sin framework es react', () => {
  assert.deepEqual(parseConfig(null), { path: 'src/components/eui', framework: 'react' })
  assert.deepEqual(parseConfig('{"path":"web/x"}'), { path: 'web/x', framework: 'react' })
  assert.deepEqual(parseConfig('{"path":"a","framework":"preact"}'), { path: 'a', framework: 'preact' })
  assert.throws(() => parseConfig('{no'), /eui.json no es un JSON válido/)
  assert.throws(() => parseConfig('{"framework":"vue"}'), /Framework «vue» no soportado/)
})

test('un framework no puede repetir una ruta de shared', () => {
  const root = fakeRegistry()
  mkdirSync(join(root, 'preact/utils'), { recursive: true })
  writeFileSync(join(root, 'preact/utils/cn.ts'), '')
  assert.throws(() => createRegistry(root, 'preact'), /Ruta duplicada en shared\/ y preact\/: utils\/cn\.ts/)
})

test('un import de carpeta resuelve a su index', () => {
  const root = fakeRegistry()
  mkdirSync(join(root, 'preact/zag'), { recursive: true })
  mkdirSync(join(root, 'preact/inputs'), { recursive: true })
  writeFileSync(join(root, 'preact/zag/index.ts'), "export * from './machine'\nimport '@zag-js/core'")
  writeFileSync(join(root, 'preact/zag/machine.ts'), '')
  writeFileSync(join(root, 'preact/inputs/Select.tsx'), "import { useMachine } from '../zag'")
  const reg = createRegistry(root, 'preact')
  const { filesToCopy, externalPackages } = collectDependencies(['inputs/Select.tsx'], reg, () => assert.fail('aviso inesperado'))
  assert.deepEqual([...filesToCopy].sort(), ['inputs/Select.tsx', 'zag/index.ts', 'zag/machine.ts'])
  assert.ok(externalPackages.has('@zag-js/core'))
})
