# EUI Preact · Fase 1: estructura del registro y CLI con framework — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganizar `registry/` en `shared/`, `react/` y `preact/` y hacer que la CLI copie según el framework de `eui.json`, sin cambiar nada para los proyectos React actuales.

**Architecture:** La lógica de la CLI que no depende de la consola pasa a `bin/lib/registry.mjs`, con funciones puras y testeables. Esa lógica ve la librería como un árbol virtual que une `registry/shared/` con `registry/<framework>/`: las rutas lógicas (`utils/cn.ts`, `buttons/Button.tsx`) no cambian, así que los imports relativos de los componentes y las rutas destino en el proyecto siguen igual. `bin/eui.mjs` queda como capa de comandos.

**Tech Stack:** Node ≥ 21 (ESM, `node:test`), sin dependencias.

**Spec:** `docs/superpowers/specs/2026-12-02-eui-preact-design.md` (sección CLI y fase 1).

## Mapa de ficheros

```
registry/shared/theme.css        ← registry/eui/theme.css
registry/shared/utils/cn.ts      ← registry/eui/utils/cn.ts
registry/react/**                ← el resto de registry/eui/**
registry/preact/.gitkeep         carpeta vacía hasta la fase 2
bin/lib/registry.mjs             lógica: árbol virtual, dependencias, config
bin/lib/registry.test.mjs        tests unitarios
bin/eui.e2e.test.mjs             tests de la CLI en un proyecto temporal
bin/eui.mjs                      comandos (usa bin/lib/registry.mjs)
package.json                     script "test"
README.md                        uso de --framework
```

---

### Task 1: Línea base de la versión actual

Antes de mover nada, se guarda lo que la CLI de hoy copia a un proyecto React, para compararlo al final.

**Files:** ninguno del repo (salida en una carpeta temporal fuera del repo)

- [ ] **Step 1: Generar la línea base**

```bash
BASE=$(mktemp -d)
cd "$BASE" && echo '{"name":"base","dependencies":{"@base-ui/react":"*","lucide-react":"*","class-variance-authority":"*","clsx":"*","tailwind-merge":"*","tw-animate-css":"*","recharts":"*"}}' > package.json
node /d/projects/eui-components/bin/eui.mjs init
node /d/projects/eui-components/bin/eui.mjs add --all
echo "$BASE" > /d/projects/eui-components/.baseline-path
find "$BASE/src" -type f | wc -l
```

Expected: `init` y `add --all` sin errores y sin lanzar instalaciones, porque todos los paquetes ya figuran en el `package.json`. El total de ficheros copiados coincide con los de `registry/eui` (57).

- [ ] **Step 2:** No hay commit. `.baseline-path` es temporal: añadir `.baseline-path` al `.gitignore` en la Task 3.

---

### Task 2: Mover el registro

**Files:** `registry/eui/**` → `registry/shared/**` y `registry/react/**`; crear `registry/preact/.gitkeep`

- [ ] **Step 1: Mover con historial**

```bash
cd /d/projects/eui-components
mkdir -p registry/shared/utils registry/react registry/preact
git mv registry/eui/theme.css registry/shared/theme.css
git mv registry/eui/utils/cn.ts registry/shared/utils/cn.ts
for d in registry/eui/*/; do git mv "$d" registry/react/; done
touch registry/preact/.gitkeep && git add registry/preact/.gitkeep
ls registry/eui 2>/dev/null; ls registry/react registry/shared registry/shared/utils
```

Expected: `registry/eui` ya no existe. `registry/react` contiene `accordion avatar badges buttons cards charts feedback hooks inputs navigation overlays panels separator sidebar tables toolbars` (sin `utils`, que ha quedado vacío y se ha ido). `registry/shared` contiene `theme.css` y `utils/cn.ts`.

Si `registry/react/utils/` quedara con algún fichero distinto de `cn.ts`, dejarlo en `react/utils/`: solo `cn.ts` es compartido.

- [ ] **Step 2:** Sin commit todavía, porque la CLI está rota hasta la Task 4. Se hace un solo commit en la Task 4.

---

### Task 3: Lógica del registro, con tests

**Files:**
- Create: `bin/lib/registry.mjs`
- Test: `bin/lib/registry.test.mjs`
- Modify: `package.json`, `.gitignore`

- [ ] **Step 1: Script de tests en `package.json`** (añadir después de `"bin"`):

```json
  "scripts": {
    "test": "node --test \"bin/**/*.test.mjs\""
  },
```

Y en `.gitignore`, añadir la línea `.baseline-path`.

- [ ] **Step 2: Test que falla, `bin/lib/registry.test.mjs`**

```js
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
```

Run: `npm test` → FAIL (`Cannot find module './registry.mjs'`).

- [ ] **Step 3: Implementación, `bin/lib/registry.mjs`**

Lleva las funciones puras de `bin/eui.mjs` (líneas 20-82), ahora parametrizadas por el registro:

```js
// Lógica del registro de EUI: el árbol de archivos de un framework y sus dependencias. Sin consola ni proceso.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, extname, basename } from 'node:path'

export const FRAMEWORKS = ['react', 'preact']
export const DEFAULT_TARGET = 'src/components/eui'
export const SOURCE_EXTENSIONS = ['.tsx', '.ts']
// Paquetes que ya trae cualquier proyecto del framework.
const IGNORED_PACKAGES = { react: new Set(['react', 'react-dom']), preact: new Set(['preact']) }

const assertFramework = (framework) => {
  if (!FRAMEWORKS.includes(framework)) throw new Error(`Framework «${framework}» no soportado. Usa: ${FRAMEWORKS.join(', ')}.`)
}

/** Archivos de una carpeta, recursivo, con rutas relativas a ella y separadores «/». */
const listFiles = (root, directory = root) =>
  !existsSync(directory) ? [] : readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name)
    if (entry.isDirectory()) return listFiles(root, entryPath)
    return entry.name === '.gitkeep' ? [] : [relative(root, entryPath).replaceAll('\\', '/')]
  })

/** La librería de un framework vista como un solo árbol: shared/ + <framework>/, con rutas lógicas. */
export function createRegistry(registryRoot, framework) {
  assertFramework(framework)
  const sources = new Map()
  for (const folder of ['shared', framework]) {
    const folderRoot = join(registryRoot, folder)
    for (const libraryPath of listFiles(folderRoot)) sources.set(libraryPath, join(folderRoot, libraryPath))
  }
  return {
    framework,
    files: [...sources.keys()],
    sourcePathOf: (libraryPath) => sources.get(libraryPath),
    read: (libraryPath) => readFileSync(sources.get(libraryPath), 'utf8'),
  }
}

/** Normaliza un nombre para compararlo: «app-sheet», «AppSheet» y «appsheet» son iguales. */
export const normalizeName = (name) => name.toLowerCase().replace(/[-_\s]/g, '')

/** Nombre de componente de un archivo: «overlays/AppSheet.tsx» → «AppSheet». */
export const componentNameOf = (libraryPath) => basename(libraryPath, extname(libraryPath))

/** Busca el archivo de la librería que corresponde a un nombre pedido por el usuario. */
export const findLibraryFile = (requestedName, libraryFiles) =>
  libraryFiles.find(
    (libraryPath) => SOURCE_EXTENSIONS.includes(extname(libraryPath)) && normalizeName(componentNameOf(libraryPath)) === normalizeName(requestedName),
  )

/** Saca todos los especificadores de import/export de un archivo fuente. */
const readImportSpecifiers = (sourceCode) =>
  [...sourceCode.matchAll(/(?:from\s+|import\s+)['"]([^'"]+)['"]/g)].map(([, specifier]) => specifier)

/** Resuelve un import relativo a su archivo real dentro de la librería, probando las extensiones. */
const resolveRelativeImport = (fromLibraryPath, specifier, libraryFiles) => {
  const basePath = join(dirname(fromLibraryPath), specifier).replaceAll('\\', '/')
  const candidates = [basePath, ...SOURCE_EXTENSIONS.map((extension) => basePath + extension)]
  return candidates.find((candidate) => libraryFiles.includes(candidate))
}

/** Nombre del paquete de npm de un import externo: «@base-ui/react/dialog» → «@base-ui/react». */
export const packageNameOf = (specifier) => {
  const segments = specifier.split('/')
  return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}

/** Recorre los imports desde los archivos pedidos y junta los archivos internos y los paquetes externos. */
export function collectDependencies(requestedPaths, registry, warn = console.warn) {
  const filesToCopy = new Set()
  const externalPackages = new Set()
  const pendingPaths = [...requestedPaths]
  const ignored = IGNORED_PACKAGES[registry.framework]

  while (pendingPaths.length > 0) {
    const currentPath = pendingPaths.pop()
    if (filesToCopy.has(currentPath)) continue
    filesToCopy.add(currentPath)
    if (![...SOURCE_EXTENSIONS, '.css'].includes(extname(currentPath))) continue

    // Sin comentarios de bloque: los ejemplos de uso no son imports reales.
    const sourceCode = registry.read(currentPath).replace(/\/\*[\s\S]*?\*\//g, '')
    for (const specifier of readImportSpecifiers(sourceCode)) {
      if (specifier.startsWith('.')) {
        const resolvedPath = resolveRelativeImport(currentPath, specifier, registry.files)
        if (resolvedPath) pendingPaths.push(resolvedPath)
        else warn(`  ! No se encontró «${specifier}», importado desde ${currentPath}`)
      } else if (!specifier.startsWith('node:')) {
        const packageName = packageNameOf(specifier)
        if (!ignored.has(packageName)) externalPackages.add(packageName)
      }
    }
  }
  return { filesToCopy, externalPackages }
}

/** Interpreta el contenido de eui.json (null si no existe). Sin framework, es react. */
export function parseConfig(rawJson) {
  let config = {}
  if (rawJson != null) {
    try { config = JSON.parse(rawJson) } catch { throw new Error('eui.json no es un JSON válido.') }
  }
  const resolved = { path: DEFAULT_TARGET, framework: 'react', ...config }
  assertFramework(resolved.framework)
  return resolved
}
```

Nota: `@import 'tw-animate-css'` de `theme.css` se detecta como paquete, igual que hoy, porque la regex de imports también cubre `import '…'` en CSS.

Run: `npm test` → PASS.

---

### Task 4: La CLI usa el registro por framework

**Files:** Modify `bin/eui.mjs` (todo el fichero)

- [ ] **Step 1: Nuevo `bin/eui.mjs`**

Mismos comandos y mensajes. Cambia solo cómo se obtiene la librería:

```js
#!/usr/bin/env node
// CLI de EUI: copia componentes al proyecto con sus dependencias, como shadcn pero sin registro a mano.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve, extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import {
  FRAMEWORKS, DEFAULT_TARGET, SOURCE_EXTENSIONS, createRegistry, collectDependencies, findLibraryFile, componentNameOf, parseConfig,
} from './lib/registry.mjs'

const REGISTRY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'registry')
const PROJECT_ROOT = process.cwd()
const CONFIG_FILE = join(PROJECT_ROOT, 'eui.json')
// Archivos que cada proyecto adapta: se copian una vez y nunca se pisan.
const PROJECT_OWNED_FILES = new Set(['theme.css'])
// Archivos base que necesita cualquier componente.
const BASE_FILES = ['utils/cn.ts', 'theme.css']

/** Lee eui.json del proyecto; sin fichero, ruta por defecto y react. */
const readConfig = () => parseConfig(existsSync(CONFIG_FILE) ? readFileSync(CONFIG_FILE, 'utf8') : null)

/** Ruta de destino de un archivo de la librería en el proyecto. */
const targetPathOf = (libraryPath, config) => join(PROJECT_ROOT, config.path, libraryPath)

/** Copia un archivo: no pisa los modificados (salvo --overwrite) ni nunca los propios del proyecto. */
const copyLibraryFile = (libraryPath, registry, config, shouldOverwrite) => {
  const sourceContent = registry.read(libraryPath)
  const targetPath = targetPathOf(libraryPath, config)

  if (existsSync(targetPath)) {
    const currentContent = readFileSync(targetPath, 'utf8')
    if (currentContent === sourceContent) return 'unchanged'
    if (PROJECT_OWNED_FILES.has(basename(libraryPath)) || !shouldOverwrite) return 'skipped'
  }
  mkdirSync(dirname(targetPath), { recursive: true })
  writeFileSync(targetPath, sourceContent)
  return 'written'
}

/** Detecta el gestor de paquetes del proyecto por su lockfile. */
const detectPackageManager = () => {
  const lockfiles = [
    ['pnpm-lock.yaml', 'pnpm'],
    ['bun.lock', 'bun'],
    ['bun.lockb', 'bun'],
    ['yarn.lock', 'yarn'],
  ]
  const match = lockfiles.find(([lockfile]) => existsSync(join(PROJECT_ROOT, lockfile)))
  return match ? match[1] : 'npm'
}

/** Instala los paquetes que faltan en el package.json del proyecto. */
const installMissingPackages = (externalPackages) => {
  const packageJsonPath = join(PROJECT_ROOT, 'package.json')
  if (!existsSync(packageJsonPath)) {
    console.warn('  ! No hay package.json: instala a mano', [...externalPackages].join(' '))
    return
  }
  const { dependencies = {}, devDependencies = {} } = JSON.parse(readFileSync(packageJsonPath, 'utf8'))
  const missingPackages = [...externalPackages].filter((packageName) => !(packageName in dependencies) && !(packageName in devDependencies))
  if (missingPackages.length === 0) return

  const packageManager = detectPackageManager()
  const installVerb = packageManager === 'npm' ? 'install' : 'add'
  console.log(`\nInstalando con ${packageManager}: ${missingPackages.join(' ')}`)
  // Un solo string porque en Windows npm es un .cmd y necesita shell; los nombres salen de imports y se validan.
  const safePackages = missingPackages.filter((packageName) => /^(@[\w.-]+\/)?[\w.-]+$/.test(packageName))
  const result = spawnSync(`${packageManager} ${installVerb} ${safePackages.join(' ')}`, { stdio: 'inherit', shell: true, cwd: PROJECT_ROOT })
  if (result.status !== 0) console.warn('  ! Falló la instalación: instala a mano', missingPackages.join(' '))
}

/** Copia una lista de archivos e imprime el resultado de cada uno. */
const copyAndReport = (libraryPaths, registry, config, shouldOverwrite) => {
  const resultLabels = { written: '+', unchanged: '=', skipped: '~' }
  const sortedPaths = [...libraryPaths].sort()
  const results = sortedPaths.map((libraryPath) => [libraryPath, copyLibraryFile(libraryPath, registry, config, shouldOverwrite)])
  results.forEach(([libraryPath, result]) => console.log(`  ${resultLabels[result]} ${libraryPath}`))
  if (results.some(([, result]) => result === 'skipped')) {
    console.log('\n  ~ = tu copia tiene cambios y no se tocó. Revísala con «eui diff <nombre>» o usa --overwrite.')
  }
}

const registryFor = (config) => createRegistry(REGISTRY_ROOT, config.framework)

/** eui init: crea eui.json y copia los archivos base. */
const runInit = (options) => {
  if (!existsSync(CONFIG_FILE)) {
    const created = parseConfig(JSON.stringify({ path: options.path ?? DEFAULT_TARGET, framework: options.framework ?? 'react' }))
    writeFileSync(CONFIG_FILE, `${JSON.stringify(created, null, 2)}\n`)
    console.log(`Creado eui.json (path: ${created.path}, framework: ${created.framework})`)
  } else if (options.framework && options.framework !== readConfig().framework) {
    throw new Error(`eui.json ya existe con framework «${readConfig().framework}». Edítalo a mano si quieres cambiarlo.`)
  }
  const config = readConfig()
  const registry = registryFor(config)
  const { filesToCopy, externalPackages } = collectDependencies(BASE_FILES, registry)
  copyAndReport(filesToCopy, registry, config, false)
  installMissingPackages(externalPackages)
  console.log(`\nListo. Importa ${config.path}/theme.css en tu CSS global.`)
}

/** eui add <nombres...>: copia los componentes con todo lo que importan. */
const runAdd = (requestedNames, options) => {
  const config = readConfig()
  const registry = registryFor(config)
  const sourceFiles = registry.files.filter((libraryPath) => SOURCE_EXTENSIONS.includes(extname(libraryPath)))
  const requestedPaths = options.all
    ? sourceFiles
    : requestedNames.map((requestedName) => {
        const libraryPath = findLibraryFile(requestedName, registry.files)
        if (!libraryPath) throw new Error(`No existe el componente «${requestedName}» en EUI para ${config.framework}. Usa «eui list» para verlos.`)
        return libraryPath
      })
  if (requestedPaths.length === 0) throw new Error('Indica qué componentes agregar: eui add button app-sheet')

  if (!existsSync(join(PROJECT_ROOT, config.path, 'theme.css'))) console.log('Aviso: falta theme.css; corre «eui init» primero.\n')

  const { filesToCopy, externalPackages } = collectDependencies(requestedPaths, registry)
  copyAndReport(filesToCopy, registry, config, options.overwrite)
  installMissingPackages(externalPackages)
}

/** eui list: muestra los componentes disponibles agrupados por carpeta. */
const runList = () => {
  const registry = registryFor(readConfig())
  const filesByFolder = Object.groupBy(
    registry.files.filter((libraryPath) => SOURCE_EXTENSIONS.includes(extname(libraryPath))),
    (libraryPath) => dirname(libraryPath),
  )
  const folders = Object.entries(filesByFolder).sort(([folderA], [folderB]) => folderA.localeCompare(folderB))
  if (folders.length === 0) console.log(`Aún no hay componentes de EUI para ${registry.framework}.`)
  folders.forEach(([folder, folderFiles]) => console.log(`${folder}: ${folderFiles.map(componentNameOf).sort().join(', ')}`))
}

/** eui diff <nombre>: compara la copia del proyecto con la de la librería (usa git diff). */
const runDiff = (requestedNames) => {
  const config = readConfig()
  const registry = registryFor(config)
  const pathsToCompare = requestedNames.length
    ? requestedNames.map((requestedName) => findLibraryFile(requestedName, registry.files) ?? requestedName)
    : registry.files.filter((libraryPath) => existsSync(targetPathOf(libraryPath, config)))

  for (const libraryPath of pathsToCompare) {
    const targetPath = targetPathOf(libraryPath, config)
    if (!registry.files.includes(libraryPath)) console.log(`? «${libraryPath}» no existe en EUI`)
    else if (!existsSync(targetPath)) console.log(`- ${libraryPath} no está en el proyecto`)
    else if (readFileSync(targetPath, 'utf8') !== registry.read(libraryPath)) {
      spawnSync('git', ['-c', 'core.safecrlf=false', 'diff', '--no-index', '--color', targetPath, registry.sourcePathOf(libraryPath)], { stdio: 'inherit' })
    }
  }
}

const HELP_TEXT = `EUI: componentes que se copian al proyecto.

  eui init [--path src/components/eui] [--framework ${FRAMEWORKS.join('|')}]
                                         Crea eui.json y copia cn.ts y theme.css (framework por defecto: react)
  eui add <nombres...> [--overwrite]     Copia componentes con sus dependencias
  eui add --all                          Copia toda la librería
  eui list                               Lista los componentes
  eui diff [nombres...]                  Muestra en qué difiere tu copia de EUI`

/** Separa los argumentos en nombres y opciones (--overwrite, --all, --path <ruta>, --framework <nombre>). */
const parseArguments = (rawArguments) => {
  const names = []
  const options = { overwrite: false, all: false }
  for (let argumentIndex = 0; argumentIndex < rawArguments.length; argumentIndex++) {
    const argument = rawArguments[argumentIndex]
    if (argument === '--overwrite') options.overwrite = true
    else if (argument === '--all') options.all = true
    else if (argument === '--path') options.path = rawArguments[++argumentIndex]
    else if (argument === '--framework') options.framework = rawArguments[++argumentIndex]
    else names.push(argument)
  }
  return { names, options }
}

const [command, ...commandArguments] = process.argv.slice(2)
const { names, options } = parseArguments(commandArguments)
const commands = {
  init: () => runInit(options),
  add: () => runAdd(names, options),
  list: runList,
  diff: () => runDiff(names),
}

try {
  ;(commands[command] ?? (() => console.log(HELP_TEXT)))()
} catch (error) {
  console.error(`Error: ${error.message}`)
  process.exit(1)
}
```

- [ ] **Step 2: Comparar con la línea base**

```bash
cd /d/projects/eui-components
BASE=$(cat .baseline-path); NEW=$(mktemp -d)
cp "$BASE/package.json" "$NEW/" && cd "$NEW"
node /d/projects/eui-components/bin/eui.mjs init && node /d/projects/eui-components/bin/eui.mjs add --all
diff -r "$BASE/src" "$NEW/src" && echo IDENTICOS
cat "$NEW/eui.json"
```

Expected: `IDENTICOS`. `eui.json` = `{ "path": "src/components/eui", "framework": "react" }`.

- [ ] **Step 3: Un `eui.json` antiguo (sin framework) sigue funcionando**

```bash
OLD=$(mktemp -d); cp "$(cat /d/projects/eui-components/.baseline-path)/package.json" "$OLD/"; cd "$OLD"
printf '{\n  "path": "src/components/eui"\n}\n' > eui.json
node /d/projects/eui-components/bin/eui.mjs add button && node /d/projects/eui-components/bin/eui.mjs list | head -3
```

Expected: copia `buttons/Button.tsx`, `utils/cn.ts` y lo que importe, y `list` muestra las carpetas de React.

- [ ] **Step 4: Commit** (movimiento y CLI juntos, para que ningún commit deje la CLI rota)

```bash
cd /d/projects/eui-components
npm test
git add -A registry bin package.json .gitignore
git commit -m "refactor: registro por framework (shared, react, preact) y CLI con --framework"
```

---

### Task 5: Tests de la CLI de extremo a extremo

**Files:** Create `bin/eui.e2e.test.mjs`

- [ ] **Step 1: Test**

```js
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

test('preact: list vacío y add de un componente de react falla', () => {
  const dir = proyecto()
  eui(dir, 'init', '--framework', 'preact')
  assert.match(eui(dir, 'list').stdout, /Aún no hay componentes de EUI para preact/)
  const r = eui(dir, 'add', 'button')
  assert.equal(r.status, 1)
  assert.match(r.stderr, /No existe el componente «button» en EUI para preact/)
})
```

`spawnSync` con `init` sin `--framework` válido crea `eui.json` antes de validar. Para que el tercer test pase, `parseConfig` valida antes de `writeFileSync`, que es lo que hace la Task 4 (`created = parseConfig(...)` y después escribir).

Comprobar antes que `AppSheet.tsx` importa `./Sheet`:
`grep -n "from './Sheet'" registry/react/overlays/AppSheet.tsx`. Si no lo importa, usar en ese test un componente cuyo import interno sí exista (ver con `grep -rn "from '\./" registry/react/overlays | head`) y ajustar las dos rutas esperadas.

Run: `npm test` → PASS (tests unitarios y e2e).

- [ ] **Step 2: Commit**

```bash
git add bin/eui.e2e.test.mjs
git commit -m "test: CLI de extremo a extremo por framework"
```

---

### Task 6: README

**Files:** Modify `README.md` (sección «Uso»)

- [ ] **Step 1:** En el bloque de comandos de «Uso», sustituir la línea de `init` por estas dos:

```bash
npx github:e-soria/eui-components init                     # React (por defecto): crea eui.json, copia cn.ts y theme.css
npx github:e-soria/eui-components init --framework preact  # Preact: igual, con los componentes de registry/preact
```

Y añadir a la lista de debajo:

```markdown
- `eui.json` guarda también el framework: `{ "path": "src/components/eui", "framework": "react" }`. Si no lo tiene, es `react`, así que los proyectos que ya usan EUI no cambian nada.
```

En «Estructura», sustituir la línea de `registry/eui/` por:

```markdown
- `registry/shared/`: lo que usan los dos frameworks (`theme.css`, `utils/cn.ts`).
- `registry/react/` y `registry/preact/`: los componentes de cada framework, con las mismas carpetas y nombres. Un archivo por componente en una carpeta por tipo. Los imports internos son relativos: así la CLI saca sola las dependencias, sin manifiesto.
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: elegir framework al iniciar EUI"
```

---

### Task 7: Cierre de la fase

- [ ] `npm test` → todos PASS.
- [ ] Repetir el Step 2 de la Task 4 (comparación con la línea base) → `IDENTICOS`.
- [ ] `git log --oneline main..feat/preact` muestra el spec, este plan y los commits de las Tasks 4-6.
- [ ] Borrar la carpeta de la línea base y `.baseline-path`.
- [ ] **No hacer push.** Informar al usuario para que decida si se sube.
