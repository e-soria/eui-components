# EUI para Preact

Fecha: 2026-12-02 · Rama: `feat/preact`

## Objetivo

Ofrecer toda la librería EUI en Preact, sin `preact/compat` ni React, con la misma API pública que la versión React. Primer proyecto que la usa: Radar de Licitaciones (Astro SSR + Preact + CSP estricta con hashes).

**Por qué no compat:** una prueba en el Radar (rama `spike/eui-preact`) mostró que `@base-ui/react` sobre `preact/compat` necesita configuración frágil: `ssr.noExternal` para cada paquete que importa `react`, más alias. Además, React real queda instalado como dependencia par. Y base-ui pone un atributo `style` en el HTML del SSR, que la CSP bloquea.

## Decisiones

- **Alcance:** toda la librería (~50 componentes, hooks y utilidades), incluido `Chart`.
- **Comportamiento:** Zag.js (`@zag-js/*`, 1.49.x) para todos los componentes con comportamiento, con un adaptador Preact propio portado del oficial de React. Es la práctica estándar: una sola base headless probada, sin mezclar con elementos nativos.
- **Gráficos:** Chart.js. Es la librería de gráficos sin framework más usada, dibuja en canvas y no tiene riesgo de CSP.
- **Organización:** las dos versiones en `main`, en carpetas separadas, como Ark UI, Zag o Lucide. El desarrollo va en `feat/preact` y se fusiona por fases.
- **Iconos:** `lucide-preact`.

## Estructura

```
registry/
  shared/            theme.css, utils/cn.ts
  react/             la versión actual (antes registry/eui/), movida sin cambios
  preact/
    zag/             adaptador: useMachine, normalizeProps, Portal
    <tipo>/<Componente>.tsx   mismas carpetas y nombres que react/
docs/<Componente>.md una nota por componente para los dos frameworks; las diferencias van en una sección «Preact»
bin/eui.mjs          CLI con framework
```

## CLI

- `init [--path <ruta>] [--framework react|preact]` escribe `eui.json`: `{ "path": "…", "framework": "preact" }`.
- `add`, `diff` y `list` leen de `registry/<framework>/` y, siempre, de `registry/shared/`.
- Un `eui.json` sin `framework` significa `react`. Los proyectos existentes (CongreDocs, WPilot) no cambian nada.
- Las dependencias se detectan igual que hoy, por los imports de cada archivo copiado. Un proyecto Preact nunca recibe `react`, `react-dom` ni `@base-ui/*`.
- Las rutas destino dentro del proyecto no cambian: `<path>/theme.css`, `<path>/utils/cn.ts`, `<path>/<tipo>/<Componente>.tsx`. `shared/` y `react/` o `preact/` se aplanan al copiar.

## Adaptador de Zag (`registry/preact/zag/`)

- Se porta de `@zag-js/react` en la versión fijada, cambiando sus hooks por los de `preact/hooks`. La cabecera del archivo anota la versión de origen.
- `useMachine(machine, props)` arranca el servicio, sincroniza las props controladas y lo detiene al desmontar.
- `normalizeProps` traduce a los nombres de Preact (por ejemplo `onChange` → `onInput` en campos de texto) y deja `style` como objeto.
- `Portal` monta su contenido en `document.body`, solo en el navegador. En SSR no renderiza nada.
- La CLI copia el adaptador con el primer componente que lo importa, como hoy hace con `cn.ts`.

## Patrón de componente

- Zag pone el ARIA, los eventos y el estado (`api.getXProps()`). EUI pone `cva`, `data-slot`, `data-size` y las clases. Se combinan con `mergeProps` de `@zag-js/core`.
- Las partes de un componente comparten el `api` por un contexto interno, como Ark y Radix.
- La API pública (nombres, props y variantes) es la misma que en la versión React. La documentación usa `className`.
- Los componentes sin comportamiento usan elementos nativos (`button`, `input`, `fieldset`, `hr`). La prop polimórfica `render` se mantiene con una implementación propia sencilla (clonar el elemento y combinar props).
- `ActionBar` aplica a mano el patrón WAI-ARIA de toolbar (foco móvil con flechas), porque Zag no tiene toolbar.

## SSR y CSP

- El contenido de los popups (Select, Menu, Tooltip, Popover, Dialog, Sheet, Command) va en `Portal` y no se renderiza en el servidor.
- El HTML del SSR no tiene atributos `style`. Donde Zag devuelve un estilo estático (por ejemplo el `<select>` oculto), EUI lo cambia por la clase `sr-only`.
- Los estilos dinámicos de posicionamiento los aplica Zag desde JS (CSSOM), que la CSP permite.

## Chart

- `Chart` dibuja un `<canvas>` con Chart.js. Los colores se leen de las variables CSS del tema (`--color-<serie>`, `--muted-foreground`, `--border`) al montar y cuando cambia `data-theme`.
- Se mantiene la API de EUI: `ChartConfig` (etiqueta, ícono y color o tema por serie), con tooltip y leyenda equivalentes a los de la versión React. Las diferencias inevitables con recharts van documentadas en `docs/Chart.md`.
- En SSR, el gráfico se renderiza como un contenedor vacío con su tamaño reservado y se dibuja al hidratar.

## Tests (solo la versión Preact)

- Vitest con jsdom, `@testing-library/preact` y `axe-core`.
- Un test por componente con comportamiento: teclado, foco, estados ARIA y una pasada de axe sin violaciones.
- Un test de SSR por componente: `preact-render-to-string` no lanza error y el HTML no contiene `style="`.
- Tests del adaptador: montar, props controladas, desmontar sin fugas y SSR sin acceder al DOM.

## Fases

Cada fase deja el repo funcionando y se fusiona por separado.

1. **Estructura y CLI:** mover a `shared/` y `react/` y añadir `--framework`. Verificación: en un proyecto React de prueba, `init` + `add --all` dejan archivos idénticos byte a byte a los de antes, y un `eui.json` sin `framework` sigue funcionando.
2. **Base Preact:** infraestructura de tests, adaptador de Zag y componentes sin comportamiento.
3. **Formularios:** Checkbox, Switch, SegmentedControl, ChipGroup, Select, SelectField y los demás `*Field`.
4. **Overlays:** Dialog, AppDialog, AppDialogFooter, Sheet, AppSheet, ConfirmDialog, FeedbackDialog, Menu, Tooltip y Command.
5. **El resto:** Collapsible, Progress, ActionBar, TabNav, Pagination, Sidebar, DateRangePicker, hooks y `sidebarCookie`.
6. **Chart.**
7. **Docs:** README («Elegir framework» y la tabla base-ui → Zag) y la sección «Preact» en las notas que lo necesiten.

## Criterios de aceptación

- Todos los componentes Preact pasan sus tests (comportamiento, axe y SSR sin `style=`).
- La versión React y los proyectos que la usan no cambian (verificado en la fase 1).
- En el Radar, en una rama nueva, `init --framework preact` + `add button select` dejan una página que se renderiza en el servidor y se hidrata, y que funciona con teclado y ratón. Todo sin cambiar la CSP y sin `preact/compat`, `react` ni `@base-ui/*` en `node_modules`. La rama `spike/eui-preact` se descarta.

## Forma de trabajo

- Commits en `feat/preact` del clon local. Sin push ni PR hasta que el usuario lo apruebe en cada fase.

## Fuera de alcance

- Tests de la versión React.
- Cambios de API en cualquier componente.
- Migrar CongreDocs o WPilot.
