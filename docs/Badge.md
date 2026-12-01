---
type: component
component: Badge
source: panel/src/components/eui/badges/Badge.tsx
---

# Badge

Etiqueta corta en mayúsculas para marcar un estado, una categoría o una identidad con poco espacio ("Publicado", "Paso 1", "Administrador"). Se entiende sola: sin tooltip y con palabras antes que siglas.

## Uso
```tsx
import { Badge } from "@/components/eui/badges/Badge";

<Badge label="Publicado" tone="green" />
<Badge label="Administrador" tone="purple" variant="outline" size="xs" />
```

Los badges que leen datos de la app (roles, estados de un sitio) no van en EUI: se arman en la app sobre este.

## Props
- `label`: el texto.
- `tone`: `neutral` (default), `primary`, `purple`, `blue`, `teal`, `green`, `lime`, `orange`, `amber`, `violet` o `destructive`.
- `variant`: `solid` (default, relleno tintado) para estados y categorías; `outline` (borde, píldora, monoespaciada) para identidades.
- `size`: `xs` para listas densas, `sm` (default) para tablas y encabezados, `lg` para fichas destacadas.
- `icon`: ícono de `lucide-react` a la izquierda, decorativo.
- `className`: ajustes de layout local.
