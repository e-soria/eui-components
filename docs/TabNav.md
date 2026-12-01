---
type: component
component: TabNav
source: panel/src/components/eui/navigation/TabNav.tsx
---

# TabNav

Barra de pestañas hechas de enlaces: cada pestaña lleva a una página o a una URL (`?tab=historial`). La abierta se marca con `aria-current="page"` y un subrayado de 2 px del color de la marca.

## Cuándo usarla
- **TabNav:** las pestañas son páginas o URLs. El servidor pinta solo la pestaña abierta (y lee solo sus datos), y el enlace se puede compartir o recargar.
- **Un widget de pestañas del cliente:** las pestañas cambian un estado local y todo el contenido ya está cargado; no hay URL que compartir.

## Uso
```tsx
import Link from "next/link";

import { TabNav, TabNavItem } from "@/components/eui/navigation/TabNav";

<TabNav aria-label="Secciones del sitio">
  <TabNavItem render={<Link href="?tab=disponibilidad" />} isCurrent>
    Disponibilidad
  </TabNavItem>
  <TabNavItem render={<Link href="?tab=historial" />}>Historial</TabNavItem>
</TabNav>
```

## Props
- `TabNav` (`<nav>`): `aria-label` es obligatorio, porque nombra la barra para el lector de pantalla. Si no caben, las pestañas hacen scroll horizontal.
- `TabNavItem` (`<a>`): `isCurrent` marca la pestaña abierta (`aria-current="page"` y `data-current`). Con `render={<Link />}` usa el enlace del framework. Alto mínimo de 44 px.
