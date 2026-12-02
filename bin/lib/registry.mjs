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
    for (const libraryPath of listFiles(folderRoot)) {
      // Lo compartido es igual para todos: un framework no puede tener su propia copia.
      if (sources.has(libraryPath)) throw new Error(`Ruta duplicada en shared/ y ${framework}/: ${libraryPath}`)
      sources.set(libraryPath, join(folderRoot, libraryPath))
    }
  }
  const sharedPaths = new Set(listFiles(join(registryRoot, 'shared')))
  return {
    framework,
    files: [...sources.keys()],
    isShared: (libraryPath) => sharedPaths.has(libraryPath),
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
  // También «carpeta/index.ts»: un import de carpeta («../zag») apunta a su index.
  const candidates = [
    basePath,
    ...SOURCE_EXTENSIONS.map((extension) => basePath + extension),
    ...SOURCE_EXTENSIONS.map((extension) => `${basePath}/index${extension}`),
  ]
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
