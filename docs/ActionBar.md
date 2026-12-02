---
type: component
component: ActionBar
source: panel/src/components/eui/toolbars/ActionBar.tsx
---

# ActionBar

Barra de acciones flotante al pie de la pantalla en todos los tamaños, sobre el `Toolbar` de base-ui: una píldora con aro fino y sombra que la separan del contenido. Tiene tres tamaños, iguales en mobile y en escritorio. Un solo tope de tabulación y flechas izquierda / derecha entre las acciones.

## Tamaños
| `size` | Acción |
|---|---|
| `sm` | 36 px de alto, texto de 12 px; cada acción mide lo que su texto |
| `md` (default) | 40 px, texto de 14 px; acciones de igual ancho |
| `lg` | 48 px, texto de 16 px e ícono de 20 px; acciones de igual ancho |

La barra mide lo que sus acciones y queda centrada, con el ícono al lado del texto. Para dos acciones de texto largo en un teléfono conviene `sm`: así entran sin cortarse (si no alcanza el ancho, el texto termina en puntos suspensivos).

Como en shadcn, el tamaño va en `data-size` de la raíz (`data-slot="action-bar"`) y la barra, su espacio y las acciones se ajustan con `group-data-[size=…]/action-bar:*`: las acciones no reciben el tamaño.

## Uso
```tsx
import Link from "next/link";

import { ActionBar, ActionBarAction } from "@/components/eui/toolbars/ActionBar";

<ActionBar ariaLabel="Acciones de sitios" size="sm">
  <ActionBarAction icon={<Plus />} label="Agregar sitio" tone="primary" onClick={openAddSheet} />
  <ActionBarAction icon={<Upload />} label="Ver servidores" render={<Link href="/servers" />} />
</ActionBar>
```

Va al final del contenido de la página: en su lugar deja un espacio del alto de la barra (`action-bar-spacer`), así lo último no queda tapado.

## Barra lateral
Si la app tiene una barra lateral fija, define `--action-bar-inset-left` con su ancho en un contenedor de la página y la barra se centra en el espacio que queda a su derecha (con transición si el ancho cambia). Sin la variable, ocupa todo el ancho. `theme.css` la deja en `0px`; el layout que tenga un sidebar fijo la redefine con su ancho.

## Props
`ActionBar`:
- `ariaLabel`: nombre de la barra para lectores de pantalla.
- `children`: una `ActionBarAction` por acción.
- `size`: `sm`, `md` (default) o `lg` (ver "Tamaños").
- `className`: se une a las clases de la barra.

`ActionBarAction`:
- `icon`: ícono de 16 px (20 px con `lg`) si no trae su propia clase `size-*`.
- `label`: texto visible al lado del ícono.
- `accessibleLabel`: nombre para lectores de pantalla cuando el texto es corto; por defecto, `label`.
- `tone`: `neutral` (default, texto claro sin fondo) o `primary` (rellena con el degradado del botón `primary`, para la acción más usada).
- `className`: ajustes puntuales; se une a las clases del tono.
- `onClick` y `disabled`: la acción es un botón. Deshabilitada no es enfocable, salvo con `focusableWhenDisabled`: para una acción que se desactiva mientras trabaja (un «Comprobando…») y no debe soltar el foco de quien la pulsó con el teclado.
- `render`: la acción es un enlace que dibuja ese elemento (ej. `<Link href="…" />`), así cada proyecto usa el enlace de su framework. Excluye a `onClick`.

## Preact
- El patrón toolbar de WAI-ARIA va hecho a mano (Zag no lo tiene): un solo tope de tabulación, flechas izquierda / derecha en bucle, y Home / End al primero y al último.
- El foco móvil (`tabIndex`) se reparte en el cliente: antes de hidratar, todas las acciones son tabulables.
- Una acción `disabled` con `focusableWhenDisabled` lleva `aria-disabled` y sigue en el recorrido de las flechas.
