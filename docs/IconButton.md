---
type: component
component: IconButton
source: panel/src/components/eui/buttons/IconButton.tsx
---

# IconButton

Botón de solo ícono con nombre accesible obligatorio (cerrar, volver, anterior / siguiente, quitar, ver). Sobre el [Button](Button.md), en variante `ghost`, `outline` o `destructive`, con [Tooltip](Tooltip.md) opcional.

## Uso
```tsx
import { ChevronLeft } from "lucide-react";

import { IconButton } from "@/components/eui/buttons/IconButton";

<IconButton icon={<ChevronLeft />} label="Año anterior" variant="outline" tooltip onClick={goToPreviousYear} />
```

## Props
- `icon`: el ícono, decorativo.
- `label`: verbo + objeto ("Quitar a Ana López del equipo"). Es el `aria-label` y el texto del tooltip; nunca "X" ni "Botón…".
- `size`: `xs` (32 px, escritorio denso), `sm` (36 px, default) o `md` (44 px, mobile). El ícono toma el tamaño salvo que traiga su propia clase `size-*`.
- `variant`: `ghost` (default) para íconos dentro de una fila, un campo o un encabezado; `outline` para íconos sueltos que tienen que verse como botón; `destructive` (borde y texto rojos) para una acción que no se deshace, como eliminar.
- `tooltip`: muestra `label` al pasar el mouse o enfocar.
- `className` y el resto de props del `Button` (`onClick`, `disabled`…). Los casos puntuales se personalizan con `className`, sin crear variantes.
