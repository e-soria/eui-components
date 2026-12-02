---
type: component
component: Tabs
source: registry/react/navigation/Tabs.tsx
---

# Tabs

Pestañas del cliente, las de shadcn sobre el `Tabs` de base-ui: cambian un estado local y el contenido de cada pestaña ya está en la página. La elegida lleva `aria-selected="true"` (y `data-selected` en Preact); sus clases usan `aria-selected:*`.

## Cuándo usarla
- **Tabs:** el cambio es local (secciones de un formulario, vistas de un mismo dato) y no hace falta una URL.
- **[TabNav](TabNav.md):** cada pestaña es una página o una URL que se puede compartir o recargar.

## Uso
```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/eui/navigation/Tabs";

<Tabs defaultValue="resumen">
  <TabsList aria-label="Vistas del pedido">
    <TabsTab value="resumen">Resumen</TabsTab>
    <TabsTab value="historial">Historial</TabsTab>
  </TabsList>
  <TabsPanel value="resumen">…</TabsPanel>
  <TabsPanel value="historial">…</TabsPanel>
</Tabs>
```

## Partes
| Parte | Qué es |
|---|---|
| `Tabs` | Estado: `value` / `defaultValue` / `onValueChange(value, details)` y `orientation` (`horizontal` por defecto, o `vertical`). |
| `TabsList` | La fila de pestañas (`role="tablist"`). Sin texto que la nombre, pasar `aria-label`. |
| `TabsTab` | Una pestaña (`<button role="tab">`); `value` la une con su panel; acepta `disabled`. |
| `TabsPanel` | El contenido de la pestaña con el mismo `value` (`role="tabpanel"`, con `aria-labelledby`). Los demás quedan ocultos. |

## Teclado
Solo la pestaña elegida entra en el orden de tabulación. Las flechas (izquierda/derecha, o arriba/abajo en vertical), Inicio y Fin mueven el foco y eligen la pestaña al llegar (activación automática).

## Preact
- Sobre `@zag-js/tabs`, con la misma API. `onValueChange(value, details)`: `details` llega como `{}`.
- En el servidor se pinta el panel elegido y los demás con `hidden`, sin `style`.
