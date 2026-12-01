---
type: component
component: EmptyStateMessage
source: panel/src/components/eui/feedback/EmptyStateMessage.tsx
---

# EmptyStateMessage

Estado vacío dentro de una sección, lista, hoja o selector: caja con borde punteado, ícono en un círculo del color primario, título, descripción y lo que llegue como `children`, tal cual (para botones, [EmptyStateActions](EmptyStateActions.md)). El título es un `<p>`, no un heading, para no alterar la jerarquía de títulos de la página. Para una página entera sin datos, [PageEmptyStateMessage](PageEmptyStateMessage.md).

## Uso
```tsx
import { EmptyStateActions } from "@/components/eui/feedback/EmptyStateActions";
import { EmptyStateMessage } from "@/components/eui/feedback/EmptyStateMessage";

<EmptyStateMessage icon={SearchX} title="Ningún sitio coincide">
  <EmptyStateActions>
    <Button variant="outline" size="sm" onClick={resetFilters}>Limpiar búsqueda</Button>
  </EmptyStateActions>
</EmptyStateMessage>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `icon` | `LucideIcon` | — | Ícono de lo que falta. |
| `title` | `string` | — | Qué falta, en pocas palabras. |
| `description` | `string` | — | Cómo seguir; siempre texto. |
| `children` | `ReactNode` | — | Contenido bajo el texto, sin envolver (ej. `EmptyStateActions`). |
| `className` | `string` | — | Clases extra de la caja. |

Reemplaza a `SectionEmptyState` de `custom/shared/empty-state/` a medida que las páginas se migran.
