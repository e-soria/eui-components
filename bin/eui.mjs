#!/usr/bin/env node
// CLI de EUI: copia componentes al proyecto con sus dependencias, como shadcn pero sin registro a mano.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve, extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const LIBRARY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'registry', 'eui')
const PROJECT_ROOT = process.cwd()
const CONFIG_FILE = join(PROJECT_ROOT, 'eui.json')
const DEFAULT_TARGET = 'src/components/eui'
const SOURCE_EXTENSIONS = ['.tsx', '.ts']
// Archivos que cada proyecto adapta: se copian una vez y nunca se pisan.
const PROJECT_OWNED_FILES = new Set(['theme.css'])
// Archivos base que necesita cualquier componente.
const BASE_FILES = ['utils/cn.ts', 'theme.css']
// Paquetes que ya trae cualquier proyecto de React.
const IGNORED_PACKAGES = new Set(['react', 'react-dom'])

/** Lista recursiva de archivos de la librería, con rutas relativas a su raíz y separadores «/». */
const listLibraryFiles = (directory = LIBRARY_ROOT) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name)
    return entry.isDirectory() ? listLibraryFiles(entryPath) : [relative(LIBRARY_ROOT, entryPath).replaceAll('\\', '/')]
  })

/** Normaliza un nombre para compararlo: «app-sheet», «AppSheet» y «appsheet» son iguales. */
const normalizeName = (name) => name.toLowerCase().replace(/[-_\s]/g, '')

/** Nombre de componente de un archivo: «overlays/AppSheet.tsx» → «AppSheet». */
const componentNameOf = (libraryPath) => basename(libraryPath, extname(libraryPath))

/** Busca el archivo de la librería que corresponde a un nombre pedido por el usuario. */
const findLibraryFile = (requestedName, libraryFiles) =>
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
const packageNameOf = (specifier) => {
  const segments = specifier.split('/')
  return specifier.startsWith('@') ? segments.slice(0, 2).join('/') : segments[0]
}

/** Recorre los imports desde los archivos pedidos y junta los archivos internos y los paquetes externos. */
const collectDependencies = (requestedPaths, libraryFiles) => {
  const filesToCopy = new Set()
  const externalPackages = new Set()
  const pendingPaths = [...requestedPaths]

  while (pendingPaths.length > 0) {
    const currentPath = pendingPaths.pop()
    if (filesToCopy.has(currentPath)) continue
    filesToCopy.add(currentPath)
    if (![...SOURCE_EXTENSIONS, '.css'].includes(extname(currentPath))) continue

    // Sin comentarios de bloque: los ejemplos de uso no son imports reales.
    const sourceCode = readFileSync(join(LIBRARY_ROOT, currentPath), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    for (const specifier of readImportSpecifiers(sourceCode)) {
      if (specifier.startsWith('.')) {
        const resolvedPath = resolveRelativeImport(currentPath, specifier, libraryFiles)
        if (resolvedPath) pendingPaths.push(resolvedPath)
        else console.warn(`  ! No se encontró «${specifier}», importado desde ${currentPath}`)
      } else if (!specifier.startsWith('node:')) {
        const packageName = packageNameOf(specifier)
        if (!IGNORED_PACKAGES.has(packageName)) externalPackages.add(packageName)
      }
    }
  }
  return { filesToCopy, externalPackages }
}

/** Lee eui.json del proyecto; si no existe, avisa y usa la ruta por defecto. */
const readConfig = () => {
  if (!existsSync(CONFIG_FILE)) return { path: DEFAULT_TARGET }
  try {
    return { path: DEFAULT_TARGET, ...JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) }
  } catch {
    throw new Error('eui.json no es un JSON válido.')
  }
}

/** Ruta de destino de un archivo de la librería en el proyecto. */
const targetPathOf = (libraryPath, config) => join(PROJECT_ROOT, config.path, libraryPath)

/** Copia un archivo: no pisa los modificados (salvo --overwrite) ni nunca los propios del proyecto. */
const copyLibraryFile = (libraryPath, config, shouldOverwrite) => {
  const sourceContent = readFileSync(join(LIBRARY_ROOT, libraryPath), 'utf8')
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
const copyAndReport = (libraryPaths, config, shouldOverwrite) => {
  const resultLabels = { written: '+', unchanged: '=', skipped: '~' }
  const sortedPaths = [...libraryPaths].sort()
  const results = sortedPaths.map((libraryPath) => [libraryPath, copyLibraryFile(libraryPath, config, shouldOverwrite)])
  results.forEach(([libraryPath, result]) => console.log(`  ${resultLabels[result]} ${libraryPath}`))
  if (results.some(([, result]) => result === 'skipped')) {
    console.log('\n  ~ = tu copia tiene cambios y no se tocó. Revísala con «eui diff <nombre>» o usa --overwrite.')
  }
}

/** eui init: crea eui.json y copia los archivos base. */
const runInit = (options) => {
  if (!existsSync(CONFIG_FILE)) {
    const targetPath = options.path ?? DEFAULT_TARGET
    writeFileSync(CONFIG_FILE, `${JSON.stringify({ path: targetPath }, null, 2)}\n`)
    console.log(`Creado eui.json (path: ${targetPath})`)
  }
  const config = readConfig()
  const { filesToCopy, externalPackages } = collectDependencies(BASE_FILES, listLibraryFiles())
  copyAndReport(filesToCopy, config, false)
  installMissingPackages(externalPackages)
  console.log(`\nListo. Importa ${config.path}/theme.css en tu CSS global.`)
}

/** eui add <nombres...>: copia los componentes con todo lo que importan. */
const runAdd = (requestedNames, options) => {
  const libraryFiles = listLibraryFiles()
  const sourceFiles = libraryFiles.filter((libraryPath) => SOURCE_EXTENSIONS.includes(extname(libraryPath)))
  const requestedPaths = options.all
    ? sourceFiles
    : requestedNames.map((requestedName) => {
        const libraryPath = findLibraryFile(requestedName, libraryFiles)
        if (!libraryPath) throw new Error(`No existe el componente «${requestedName}». Usa «eui list» para verlos.`)
        return libraryPath
      })
  if (requestedPaths.length === 0) throw new Error('Indica qué componentes agregar: eui add button app-sheet')

  const config = readConfig()
  if (!existsSync(join(PROJECT_ROOT, config.path, 'theme.css'))) console.log('Aviso: falta theme.css; corre «eui init» primero.\n')

  const { filesToCopy, externalPackages } = collectDependencies(requestedPaths, libraryFiles)
  copyAndReport(filesToCopy, config, options.overwrite)
  installMissingPackages(externalPackages)
}

/** eui list: muestra los componentes disponibles agrupados por carpeta. */
const runList = () => {
  const filesByFolder = Object.groupBy(
    listLibraryFiles().filter((libraryPath) => SOURCE_EXTENSIONS.includes(extname(libraryPath))),
    (libraryPath) => dirname(libraryPath),
  )
  Object.entries(filesByFolder)
    .sort(([folderA], [folderB]) => folderA.localeCompare(folderB))
    .forEach(([folder, folderFiles]) => console.log(`${folder}: ${folderFiles.map(componentNameOf).sort().join(', ')}`))
}

/** eui diff <nombre>: compara la copia del proyecto con la de la librería (usa git diff). */
const runDiff = (requestedNames) => {
  const libraryFiles = listLibraryFiles()
  const config = readConfig()
  const pathsToCompare = requestedNames.length
    ? requestedNames.map((requestedName) => findLibraryFile(requestedName, libraryFiles) ?? requestedName)
    : libraryFiles.filter((libraryPath) => existsSync(targetPathOf(libraryPath, config)))

  for (const libraryPath of pathsToCompare) {
    const targetPath = targetPathOf(libraryPath, config)
    if (!libraryFiles.includes(libraryPath)) console.log(`? «${libraryPath}» no existe en EUI`)
    else if (!existsSync(targetPath)) console.log(`- ${libraryPath} no está en el proyecto`)
    else if (readFileSync(targetPath, 'utf8') !== readFileSync(join(LIBRARY_ROOT, libraryPath), 'utf8')) {
      spawnSync('git', ['-c', 'core.safecrlf=false', 'diff', '--no-index', '--color', targetPath, join(LIBRARY_ROOT, libraryPath)], { stdio: 'inherit' })
    }
  }
}

const HELP_TEXT = `EUI: componentes que se copian al proyecto.

  eui init [--path src/components/eui]   Crea eui.json y copia cn.ts y theme.css
  eui add <nombres...> [--overwrite]     Copia componentes con sus dependencias
  eui add --all                          Copia toda la librería
  eui list                               Lista los componentes
  eui diff [nombres...]                  Muestra en qué difiere tu copia de EUI`

/** Separa los argumentos en nombres y opciones (--overwrite, --all, --path <ruta>). */
const parseArguments = (rawArguments) => {
  const names = []
  const options = { overwrite: false, all: false }
  for (let argumentIndex = 0; argumentIndex < rawArguments.length; argumentIndex++) {
    const argument = rawArguments[argumentIndex]
    if (argument === '--overwrite') options.overwrite = true
    else if (argument === '--all') options.all = true
    else if (argument === '--path') options.path = rawArguments[++argumentIndex]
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
