# EUI

Librería de componentes de React (React 19, `@base-ui/react`) o de Preact (Preact 11, Zag.js), con Tailwind v4, que se **copian** al proyecto, como shadcn: el código queda en el proyecto y se puede ajustar. La CLI trae cada componente con los archivos de EUI que importa y los paquetes de npm que necesita.

## Uso

Se corre desde la raíz del proyecto, con Node 21 o superior:

```bash
npx github:e-soria/eui-components init                     # React (por defecto): crea eui.json, copia cn.ts y theme.css
npx github:e-soria/eui-components init --framework preact  # Preact: igual, con los componentes de registry/preact
npx github:e-soria/eui-components add button app-sheet # copia componentes y sus dependencias
npx github:e-soria/eui-components add --all            # copia toda la librería
npx github:e-soria/eui-components list                 # lista los componentes
npx github:e-soria/eui-components diff [componentes]   # compara tu copia con la de EUI
```

- Los nombres aceptan `AppSheet`, `app-sheet` o `appsheet`.
- `eui.json` define dónde se copian: `{ "path": "src/components/eui" }`. `init --path <ruta>` cambia la ruta.
- `eui.json` guarda también el framework: `{ "path": "src/components/eui", "framework": "react" }`. Si no lo tiene, es `react`, así que los proyectos que ya usan EUI no cambian nada.
- `add` no pisa un archivo que el proyecto cambió: lo marca con `~`. Revísalo con `diff` y usa `--overwrite` para reemplazarlo.
- `theme.css` se copia una sola vez y nunca se pisa: es la paleta de cada proyecto. Se importa en el CSS global después de Tailwind.
- Los paquetes que faltan se instalan con el gestor del proyecto (npm, pnpm, yarn o bun, según el lockfile).

## Elegir framework

`init --framework react|preact` lo elige y lo guarda en `eui.json`. Sin la opción, o en un `eui.json` sin `framework`, es `react`. Después `add`, `diff` y `list` usan solo los componentes de ese framework. Para cambiarlo en un proyecto que ya tiene `eui.json`, hay que editarlo a mano.

Las dos versiones tienen los mismos componentes, nombres y props. Las diferencias de cada componente van en la sección «Preact» de su nota en `docs/`.

Un proyecto Preact necesita:
- **Preact 11** y Tailwind v4. No usa `preact/compat`, y la CLI nunca le instala `react`, `react-dom` ni `@base-ui/*`.
- **Paquetes:** los instala la CLI según lo que importe cada componente copiado: `@zag-js/*` (comportamiento accesible), `lucide-preact` (íconos), `class-variance-authority`, `clsx` y `tailwind-merge`. El adaptador de Zag para Preact (`zag/`) se copia con el primer componente que lo usa.
- **Varias islas en una página** (Astro): `useId` de Preact repite los ids entre raíces distintas. Cada raíz se envuelve en un `IdPrefix` con un prefijo distinto (ver [IdPrefix](docs/IdPrefix.md)). Con una sola raíz no hace falta.
- **CSP estricta:** el HTML del servidor no lleva atributos `style`. Los popups (Select, Menu, Tooltip, Dialog, Sheet, CommandDialog) no se pintan en el servidor, y los estilos que dependen de un valor (posición de un popup, ancho de `Progress`, color de las muestras de `ColorField`) se aplican desde el cliente por CSSOM, que la CSP permite.

## Estructura

- `registry/shared/`: lo que usan los dos frameworks (`theme.css`, `utils/cn.ts`).
- `registry/react/` y `registry/preact/`: los componentes de cada framework, con las mismas carpetas y nombres. Un archivo por componente en una carpeta por tipo. Los imports internos son relativos: así la CLI saca sola las dependencias, sin manifiesto.
- `docs/`: la guía (convenciones, tema) y una nota por componente.
- `bin/eui.mjs`: la CLI, sin dependencias; su lógica (árbol del registro por framework y dependencias) está en `bin/lib/registry.mjs`.

## Mejorar EUI

Una mejora que sirva a cualquier proyecto se hace aquí, con push a `main`. Después, cada proyecto la trae con `diff` y `add --overwrite`. EUI no importa nada de una app ni lleva colores, textos o reglas de un proyecto.
