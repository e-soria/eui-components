---
type: component
component: Pagination
source: panel/src/components/eui/navigation/Pagination.tsx
---

# Pagination

Los números de página de una lista larga, con una flecha a cada lado. Es el `Pagination` de shadcn llevado a EUI con la misma API: cada página es un enlace, así que se puede guardar o compartir, y la actual lleva `aria-current="page"`.

## Uso
```tsx
import Link from "next/link";

import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/eui/navigation/Pagination";

<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious aria-disabled="true" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink render={<Link href="?pagina=1" />} isActive>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink render={<Link href="?pagina=2" />}>2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext render={<Link href="?pagina=2" />} />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

## Piezas
- `Pagination`: el `<nav>`. Su nombre accesible es «Paginación»; se cambia con `aria-label`.
- `PaginationContent` (`<ul>`) y `PaginationItem` (`<li>`).
- `PaginationLink`: una página, con el aspecto de `Button` (`ghost`, y `outline` si es la actual con `isActive`). Con `render={<Link />}` usa el enlace del framework.
- `PaginationPrevious` y `PaginationNext`: las flechas; en mobile queda solo el ícono. En la primera o la última página se pintan con `aria-disabled="true"` y sin `render`: quedan apagadas y sin foco, y la barra no cambia de ancho.
- `PaginationEllipsis`: los `…` entre páginas que no se muestran, ocultos al lector de pantalla.

Qué números mostrar lo decide la app, no EUI. Todos miden 44 px, lo mínimo para tocar con el dedo.
