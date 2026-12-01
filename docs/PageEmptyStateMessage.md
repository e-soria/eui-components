---
type: component
component: PageEmptyStateMessage
source: panel/src/components/eui/feedback/PageEmptyStateMessage.tsx
---

# PageEmptyStateMessage

Estado vacío de una página entera sin datos: tarjeta grande con halos de luz del color primario (`--brand`), ícono en un recuadro violeta (`--purple-color`), título como `<h1>` (reemplaza a todo el contenido de la página, así que es su título), descripción y lo que llegue como `children`, tal cual. Para una fila de botones, [EmptyStateActions](EmptyStateActions.md). Para lo vacío dentro de una sección, [EmptyStateMessage](EmptyStateMessage.md).

## Uso
```tsx
import { EmptyStateActions } from "@/components/eui/feedback/EmptyStateActions";
import { PageEmptyStateMessage } from "@/components/eui/feedback/PageEmptyStateMessage";

<PageEmptyStateMessage icon={Users} title="Importa o agrega tu primer sitio" description="…">
  <EmptyStateActions>
    <Button size="lg" onClick={onAddSite}>Agregar primer sitio</Button>
    <Button variant="secondary" size="lg" render={<Link href="…" />}>Importar sitios</Button>
  </EmptyStateActions>
</PageEmptyStateMessage>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `icon` | `LucideIcon` | — | Ícono de lo que falta. |
| `title` | `string` | — | Qué falta; se dibuja como `<h1>`. |
| `description` | `string` | — | Cómo seguir; siempre texto. |
| `children` | `ReactNode` | — | Contenido bajo el texto, sin envolver (ej. `EmptyStateActions`). |
| `className` | `string` | — | Clases extra de la tarjeta. |

Reemplaza a `PageEmptyState` de `custom/shared/empty-state/` a medida que las páginas se migran.
