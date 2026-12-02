---
type: index
---

# EUI

Librería de UI propia. Nació en CongreDocs, creció en WPilot y vive en este repo (`registry/react/` y `registry/preact/`, con lo común en `registry/shared/`), con un archivo por componente en una carpeta por tipo (`buttons/`, `inputs/`, `overlays/`, `panels/`, `cards/`, `sidebar/`, `tables/`, `accordion/`, `separator/`, `avatar/`, `badges/`, `toolbars/`, `charts/`…). Hay una versión para React y otra para Preact, con los mismos componentes, nombres y props. El comportamiento accesible sale de `@base-ui/react` en React y de Zag.js (`@zag-js/*`) en Preact; la API, las variantes y los estilos son de EUI y son los mismos en los dos. No importa nada de la app, así se puede llevar a otro proyecto: los colores salen de las variables de su tema, [`theme.css`](../registry/shared/theme.css) (`--brand`, `--border`, `--popover`…).

## Convenciones

Las mismas de los componentes actuales de shadcn:
- **Una sola `cva` por componente** (`<componente>Variants`), solo si tiene variantes. Nada de mapas de clases, contextos ni constantes para repartir un tamaño o un tono.
- **La raíz lleva `data-slot`** y, si sus piezas cambian según una prop, también `data-size` o `data-variant`; las piezas se ajustan con `group-data-[size=…]/<componente>:*` (ej. `ActionBar`).
- **Un tono que pintan varias piezas va en una variable CSS**: el tono fija `--badge-tone` o `--chip-tone` y cada pieza la usa (`bg-(--chip-tone)/10`).
- **Comentarios de una línea** y solo para lo que el código no dice: el porqué de una decisión o una trampa de base-ui o de Zag. Cada componente exportado lleva una línea que dice qué es.
- **Formato del proyecto que la usa:** en WPilot, comillas simples y sin `;` (Prettier). Los comentarios siguen en español, como en CongreDocs, para que los cambios se puedan pasar de un proyecto al otro.

## Tema

`theme.css` es todo lo que EUI necesita de la hoja global y se importa una vez, después de Tailwind (`panel/src/app/globals.css`). Tiene dos partes:

- **Contrato** (no se edita): la variante `dark:` siempre activa (EUI está calibrada en oscuro), las animaciones de `tw-animate-css` y el `@theme inline` que convierte cada token en clases (`bg-card`, `text-muted-foreground`, `border-input`…).
- **Valores** (el `:root` del final): a qué color de la paleta del proyecto apunta cada token. Es lo único que cambia de un proyecto a otro.

| Token | Para qué | En WPilot |
|---|---|---|
| `background`, `foreground`, `title-color` | Fondo de la página y texto | `canvas`, `primary` |
| `card`, `popover` (+ `-foreground`) | Tarjetas, menús y hojas | `surface`, `surface-muted` |
| `brand` (+ `-foreground`, `-soft`, `-deep`, `-glow`) | Color de marca: botón principal, foco, elegido | `accent` (verde del logo), sin brillo |
| `subtle` (+ `-foreground`) | Fondo del botón `secondary` | `glass-strong` |
| `muted` (+ `-foreground`) | Fondos apagados y texto secundario | `surface-muted`, `secondary` |
| `highlight` (+ `-foreground`) | Fondo de la opción bajo el mouse | `edge` |
| `destructive` | Eliminar y errores | `error` |
| `border`, `separator`, `input`, `ring` | Bordes, divisores, borde de campos y foco | `edge`, `#626262`, `focus` |
| `input-background` | Fondo de `Input`, `Select` y `Textarea` (antes, `input` al 30 %). Mejora para llevar a CongreDocs | `transparent` |
| `sidebar` (+ `-foreground`, `-accent`, `-accent-foreground`, `-ring`) | La columna de `Sidebar`, sus enlaces, el elegido y el foco | `canvas`, `secondary`, `glass-strong`, `primary`, `focus` |
| `green-color` … `violet-color` | Tonos de badges, chips y fichas | `accent`, `info`, `warning`, `error`; el resto, propios |
| `heading-font` | Tipografía de títulos (`font-heading`) | `font-display` |
| `action-bar-inset-left` | Ancho del sidebar a la izquierda de `ActionBar` | `0px` |

`brand`, `subtle` y `highlight` son los `primary`, `secondary` y `accent` de shadcn con otro nombre: en WPilot (y en muchos proyectos) esos tres ya significan otra cosa. Los valores de las props (`variant="primary"`, `tone="primary"`) no cambian.

## Llevarla a otro proyecto

Con la CLI de este repo (ver el [README](../README.md)). Necesita React 19 o Preact 11, y Tailwind v4. Para Preact, `init --framework preact`.

1. `npx github:e-soria/eui-components init` crea `eui.json`, copia `cn.ts` y `theme.css` e instala sus paquetes.
2. `npx github:e-soria/eui-components add <componentes>` copia cada componente con los archivos de EUI que importa e instala los paquetes de npm que falten.
3. Importar `theme.css` después de Tailwind y reescribir su `:root` con la paleta del proyecto. Si el proyecto no es solo oscuro, revisar cada componente en claro y cambiar la variante `dark:` del contrato.
4. Dar a los archivos el formato del proyecto (Prettier) sin cambiar nada más, así las mejoras se pueden pasar de un proyecto a otro.

Los radios (`rounded-md`, `rounded-lg`…) y los tamaños de texto son los de Tailwind o los del proyecto: EUI no los redefine.

## Preact

La versión Preact cambia la base del comportamiento, no la API: cada primitiva de base-ui que usa EUI tiene su equivalente. Zag pone el ARIA, los eventos y el estado; EUI añade los mismos atributos `data-*` de base-ui que leen sus clases (`data-checked`, `data-open`, `data-highlighted`…), así las clases son las de React.

| base-ui | Preact |
|---|---|
| `dialog` (Dialog, Sheet y sus composiciones) | `@zag-js/dialog`, con `@zag-js/presence` para la animación de salida |
| `menu` | `@zag-js/menu` |
| `select` | `@zag-js/select` |
| `tooltip` | `@zag-js/tooltip` |
| `switch` | `@zag-js/switch` |
| `checkbox` | `@zag-js/checkbox` |
| `toggle-group` / `toggle` (ChipGroup) | `@zag-js/toggle-group` |
| `collapsible` | `@zag-js/collapsible` |
| `tabs` | `@zag-js/tabs` |
| `toast` (Toast) | `@zag-js/toast` |
| `progress` | `<div role="progressbar">` nativo con su ARIA |
| `autocomplete` (Command) | `@zag-js/combobox`, en línea y siempre abierto |
| `toolbar` (ActionBar) | Implementación propia del patrón toolbar de WAI-ARIA (Zag no lo tiene) |
| `button`, `input`, `fieldset`, `separator` | Elementos nativos (`<button>`, `<input>`, `<fieldset>`, `<div role="separator">`) |
| `use-render` / `merge-props` (prop `render`) | `utils/useRender.ts` y `mergeProps` de `@zag-js/core` |

Piezas propias de Preact: `zag/` (el adaptador de Zag: `useMachine`, `normalizeProps`, `Portal`…), `utils/useStableId.ts` ([IdPrefix](IdPrefix.md)) y `utils/dialogRoot.ts` (lo común a Dialog y Sheet).

Para la CSP estricta, el HTML del servidor no lleva atributos `style`: los popups van en un `Portal` que no pinta nada en el servidor y los estilos que dependen de un valor se aplican desde el cliente. Los ejemplos de las notas importan de `lucide-react` y usan el `Link` de Next; en Preact, los íconos salen de `lucide-preact` y el enlace es el del framework. Lo que cambia en cada componente va en la sección «Preact» de su nota.

## Componentes

- [Button](Button.md) — botón con variantes de color y tamaños, también para filas tocables y enlaces.
- [IconButton](IconButton.md) — botón de solo ícono con nombre accesible y tooltip opcional.
- [PanelButton](PanelButton.md) — fila tocable de un `Panel`: ícono, título, descripción y flecha.
- [Panel](Panel.md) — grupo de filas en una tarjeta, con título opcional y variante de zona peligrosa.
- [Card](Card.md) — superficie con borde que agrupa un bloque, con título y descripción.
- [Dialog](Dialog.md) — tarjeta centrada con fondo oscurecido; base de los diálogos.
- [AppDialog](AppDialog.md) — diálogo armado: ícono del tono, título, cuerpo con scroll y pie con botones.
- [AppDialogFooter](AppDialogFooter.md) — pie de `AppDialog` con uno o dos botones.
- [ConfirmDialog](ConfirmDialog.md) — confirmación de una acción, con texto a escribir en las graves.
- [FeedbackDialog](FeedbackDialog.md) — resultado de algo que ya terminó, con un solo botón que lo cierra.
- [Menu](Menu.md) — menú desplegable de acciones, con teclado y foco de base-ui (Zag en Preact).
- [Command](Command.md) — lista de opciones con buscador y teclado; `CommandDialog` es la paleta de Ctrl/⌘+K.
- [Tooltip](Tooltip.md) — globo con un texto corto al pasar el mouse o enfocar.
- [Sheet](Sheet.md) — hoja lateral o inferior; `responsive` sube desde abajo en mobile y entra por la derecha desde `lg`.
- [AppSheet](AppSheet.md) — hoja armada sobre `Sheet`: encabezado, cuerpo con scroll, pie y "‹ Volver" para las apiladas.
- [PageEmptyStateMessage](PageEmptyStateMessage.md) — estado vacío de una página entera sin datos.
- [EmptyStateMessage](EmptyStateMessage.md) — estado vacío dentro de una sección, lista u hoja.
- [EmptyStateActions](EmptyStateActions.md) — fila de acciones de un estado vacío, opcional.
- [FormErrorAlert](FormErrorAlert.md) — mensaje de error de un campo o de un formulario.
- [Alert](Alert.md) — alerta en línea de error, éxito o aviso.
- [HighlightMessage](HighlightMessage.md) — dato destacado de una pantalla, en ámbar.
- [Toast](Toast.md) — aviso breve en una esquina que se cierra solo; `toast()` se llama desde cualquier sitio.
- [LoadingSpinner](LoadingSpinner.md) — indicador de carga centrado.
- [Progress](Progress.md) — barra de progreso de 0 a 100; el de shadcn sobre base-ui.
- [TextField](TextField.md) — campo de texto con label, ícono, pista y error.
- [Input](Input.md) — input crudo sin label, para buscadores.
- [FieldLabel](FieldLabel.md) — label con el sufijo obligatorio / opcional.
- [FieldFooter](FieldFooter.md) — pista o error bajo un campo.
- [PasswordField](PasswordField.md) — contraseña con botón para mostrar u ocultar.
- [TextareaField](TextareaField.md) — texto largo con label, pista y error.
- [Textarea](Textarea.md) — textarea crudo.
- [CheckboxField](CheckboxField.md) — checkbox con label, en fila o tarjeta.
- [Checkbox](Checkbox.md) — checkbox crudo, para matrices.
- [SwitchField](SwitchField.md) — switch con su etiqueta, en fila o en encabezado.
- [Switch](Switch.md) — switch crudo.
- [SegmentedControl](SegmentedControl.md) — elegir 1 entre 2 a 4 opciones a la vista.
- [ColorField](ColorField.md) — elegir un color entre muestras, con una propia opcional.
- [DateRangePicker](DateRangePicker.md) — rango de fechas para filtros.
- [Select](Select.md) — desplegable para elegir una entre muchas opciones.
- [SelectField](SelectField.md) — desplegable con label, pista y error.
- [ChipGroup](ChipGroup.md) — fila de chips excluyentes para filtrar una lista.
- [Fieldset](Fieldset.md) — grupo de controles con su título.
- [Collapsible](Collapsible.md) — bloque que se abre y se cierra.
- [Separator](Separator.md) — línea divisoria horizontal.
- [ActionBar](ActionBar.md) — barra de acciones fija al pie en todos los tamaños.
- [Avatar](Avatar.md) — círculo con las iniciales de una persona.
- [Badge](Badge.md) — etiqueta corta para un estado, una categoría o una identidad.
- [Table](Table.md) — tabla de datos semántica con scroll horizontal y densidad `md` / `sm`.
- [Sidebar](Sidebar.md) — columna de navegación que se pliega a íconos y es una hoja en mobile; el de shadcn con la misma API.
- [Chart](Chart.md) — gráficos de shadcn sobre recharts, con colores y etiquetas por `ChartConfig`.
- [Breadcrumb](Breadcrumb.md) — ruta de la pantalla actual, con los pasos anteriores como enlaces; el de shadcn con la misma API.
- [TabNav](TabNav.md) — barra de pestañas hechas de enlaces, para pestañas que son páginas o URLs.
- [Tabs](Tabs.md) — pestañas del cliente que cambian un estado local; el de shadcn con la misma API.
- [Pagination](Pagination.md) — números de página con flechas, hechos de enlaces; el de shadcn con la misma API.
- [IdPrefix](IdPrefix.md) — solo Preact: prefijo de ids para una página con varias islas.

Piezas internas: `utils/cn.ts` (une clases de Tailwind), `hooks/useIsMobile.ts` (si la pantalla está por debajo de `md`) y `hooks/useCloseOnBack.ts` / `hooks/useDialogRootCloseOnBack.ts` (el botón atrás del dispositivo cierra la hoja abierta).
