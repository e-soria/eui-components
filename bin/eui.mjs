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
// Carpetas de infraestructura (helpers, adaptador de Zag): se copian como dependencias, pero «list» no las muestra.
const INTERNAL_FOLDERS = ['utils', 'zag']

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
    registry.files.filter(
      (libraryPath) =>
        SOURCE_EXTENSIONS.includes(extname(libraryPath)) &&
        !registry.isShared(libraryPath) &&
        !INTERNAL_FOLDERS.includes(libraryPath.split('/')[0]),
    ),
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
    else if (argument === '--path' || argument === '--framework') {
      const value = rawArguments[++argumentIndex]
      if (!value || value.startsWith('--')) throw new Error(`${argument} requiere un valor.`)
      options[argument.slice(2)] = value
    }
    else names.push(argument)
  }
  return { names, options }
}

const [command, ...commandArguments] = process.argv.slice(2)
const commands = {
  init: (names, options) => runInit(options),
  add: (names, options) => runAdd(names, options),
  list: runList,
  diff: (names) => runDiff(names),
}

try {
  const { names, options } = parseArguments(commandArguments)
  ;(commands[command] ?? (() => console.log(HELP_TEXT)))(names, options)
} catch (error) {
  console.error(`Error: ${error.message}`)
  process.exit(1)
}
