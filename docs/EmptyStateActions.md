---
type: component
component: EmptyStateActions
source: panel/src/components/eui/feedback/EmptyStateActions.tsx
---

# EmptyStateActions

Fila de acciones de un estado vacío ([PageEmptyStateMessage](PageEmptyStateMessage.md) o [EmptyStateMessage](EmptyStateMessage.md)): apiladas a lo ancho en mobile y en fila centrada desde `sm`. Es opcional: los mensajes dibujan sus `children` tal cual, así que si hace falta otra distribución se pasan sin esta pieza.

## Uso
```tsx
import { EmptyStateActions } from "@/components/eui/feedback/EmptyStateActions";

<EmptyStateActions>
  <Button size="lg" onClick={onAddSite}>Agregar primer sitio</Button>
  <Button variant="secondary" size="lg" render={<Link href="…" />}>Importar sitios</Button>
</EmptyStateActions>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` | — | Las acciones. |
| `className` | `string` | — | Clases extra de la fila. |

Acepta además las props de un `<div>`.
