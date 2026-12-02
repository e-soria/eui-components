import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), 'eui.mjs')
// Paquetes ya «instalados» para que la CLI no lance npm
const DEPS = Object.fromEntries(['@base-ui/react', 'lucide-react', 'class-variance-authority', 'clsx', 'tailwind-merge', 'tw-animate-css', 'recharts'].map((p) => [p, '*']))

function proyecto() {
  const dir = mkdtempSync(join(tmpdir(), 'eui-e2e-'))
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'p', dependencies: DEPS }))
  return dir
}
const eui = (dir, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: 'utf8' })

test('init por defecto: react', () => {
  const dir = proyecto()
  assert.equal(eui(dir, 'init').status, 0)
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'eui.json'), 'utf8')), { path: 'src/components/eui', framework: 'react' })
  assert.ok(existsSync(join(dir, 'src/components/eui/theme.css')))
  assert.ok(existsSync(join(dir, 'src/components/eui/utils/cn.ts')))
})

test('init --framework preact --path: copia shared y guarda el framework', () => {
  const dir = proyecto()
  assert.equal(eui(dir, 'init', '--framework', 'preact', '--path', 'web/eui').status, 0)
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'eui.json'), 'utf8')), { path: 'web/eui', framework: 'preact' })
  assert.ok(existsSync(join(dir, 'web/eui/theme.css')))
})

test('init con framework desconocido falla sin crear eui.json', () => {
  const dir = proyecto()
  const r = eui(dir, 'init', '--framework', 'vue')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /Framework «vue» no soportado/)
  assert.equal(existsSync(join(dir, 'eui.json')), false)
})

test('init con otro framework sobre un eui.json existente falla', () => {
  const dir = proyecto()
  eui(dir, 'init')
  const r = eui(dir, 'init', '--framework', 'preact')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /ya existe con framework «react»/)
})

test('add en react copia el componente con sus dependencias internas', () => {
  const dir = proyecto()
  eui(dir, 'init')
  assert.equal(eui(dir, 'add', 'app-sheet').status, 0)
  assert.ok(existsSync(join(dir, 'src/components/eui/overlays/AppSheet.tsx')))
  assert.ok(existsSync(join(dir, 'src/components/eui/overlays/Sheet.tsx')))
})

test('preact: list oculta lo compartido y la infraestructura, y add de un componente que no existe falla', () => {
  const dir = proyecto()
  eui(dir, 'init', '--framework', 'preact')
  const { stdout } = eui(dir, 'list')
  assert.doesNotMatch(stdout, /^(utils|zag):/m)
  assert.doesNotMatch(stdout, /\bcn\b/)
  assert.match(stdout, /^buttons: Button, IconButton, PanelButton$/m)
  const r = eui(dir, 'add', 'noexiste')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /No existe el componente «noexiste» en EUI para preact/)
})

test('react: list no muestra utils: cn, pero add --all sigue copiando utils/cn.ts', () => {
  const dir = proyecto()
  eui(dir, 'init')
  const { stdout } = eui(dir, 'list')
  assert.match(stdout, /^buttons: .*\bButton\b/m)
  assert.doesNotMatch(stdout, /^utils:/m)
  assert.equal(eui(dir, 'add', '--all').status, 0)
  assert.ok(existsSync(join(dir, 'src/components/eui/utils/cn.ts')))
})

test('--framework sin valor falla', () => {
  const dir = proyecto()
  const r = eui(dir, 'init', '--framework')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /--framework requiere un valor/)
  assert.equal(existsSync(join(dir, 'eui.json')), false)
})
