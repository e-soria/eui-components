---
type: component
component: Breadcrumb
source: panel/src/components/eui/navigation/Breadcrumb.tsx
---

# Breadcrumb

La ruta de la pantalla actual («Servidores › Hetzner Nuremberg»): los pasos anteriores son enlaces y el último es la página, marcada con `aria-current="page"`. Es el `Breadcrumb` de shadcn llevado a EUI con la misma API, sin `BreadcrumbEllipsis`.

## Uso
```tsx
import Link from "next/link";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/eui/navigation/Breadcrumb";

<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink render={<Link href="/servers" />}>Servidores</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Hetzner Nuremberg</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

## Piezas
- `Breadcrumb`: el `<nav>`. Su nombre accesible es «Ruta de navegación»; se cambia con `aria-label`.
- `BreadcrumbList` (`<ol>`) y `BreadcrumbItem` (`<li>`).
- `BreadcrumbLink`: un paso anterior. Con `render={<Link />}` usa el enlace del framework.
- `BreadcrumbPage`: el paso actual; no es enlace.
- `BreadcrumbSeparator`: el `›` entre pasos (`ChevronRight`), oculto al lector de pantalla; con hijos se cambia por otro.

Los textos largos se recortan con `…` en vez de partir la línea.
