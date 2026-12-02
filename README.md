# EUI

Librería de componentes de React (React 19, Tailwind v4, `@base-ui/react`) que se **copian** al proyecto, como shadcn: el código queda en el proyecto y se puede ajustar. La CLI trae cada componente con los archivos de EUI que importa y los paquetes de npm que necesita.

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

## Estructura

- `registry/shared/`: lo que usan los dos frameworks (`theme.css`, `utils/cn.ts`).
- `registry/react/` y `registry/preact/`: los componentes de cada framework, con las mismas carpetas y nombres. Un archivo por componente en una carpeta por tipo. Los imports internos son relativos: así la CLI saca sola las dependencias, sin manifiesto.
- `docs/`: la guía (convenciones, tema) y una nota por componente.
- `bin/eui.mjs`: la CLI, sin dependencias.

## Mejorar EUI

Una mejora que sirva a cualquier proyecto se hace aquí, con push a `main`. Después, cada proyecto la trae con `diff` y `add --overwrite`. EUI no importa nada de una app ni lleva colores, textos o reglas de un proyecto.
