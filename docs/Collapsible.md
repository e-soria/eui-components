---
type: component
component: Collapsible
source: panel/src/components/eui/accordion/Collapsible.tsx
---

# Collapsible

Bloque que se abre y se cierra, sobre el `Collapsible` de base-ui. El panel anima el alto con `grid-template-rows` (sin medir). base-ui marca el estado con `data-open` / `data-closed` en la raíz y el panel y con `data-panel-open` en el trigger; los hijos reaccionan con `group-data-open/collapsible:*` (ej. girar un chevron).

## Uso
```tsx
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/eui/accordion/Collapsible";

<Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
  <CollapsibleTrigger>Ver permisos</CollapsibleTrigger>
  <CollapsiblePanel>…</CollapsiblePanel>
</Collapsible>
```

## Partes
| Parte | Qué es |
|---|---|
| `Collapsible` | Estado (`open`, `onOpenChange`, `defaultOpen`); marca el grupo `collapsible`. |
| `CollapsibleTrigger` | Lo que abre y cierra (un `<button>`; acepta `render`). |
| `CollapsiblePanel` | El contenido plegable, con la animación de alto. |

## Preact
- `onOpenChange(open, details)`: `details` llega como `{}`.
- El panel se oculta (`hidden`) cuando terminan sus transiciones y marca `data-starting-style` / `data-ending-style`, como base-ui.
