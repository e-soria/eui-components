---
type: component
component: PanelButton
source: panel/src/components/eui/buttons/PanelButton.tsx
---

# PanelButton

Fila tocable de un [Panel](Panel.md): ícono en ficha, título, descripción opcional y flecha. Abre una hoja, una confirmación o una subpágina. Está armado sobre [Button](Button.md) `ghost` con `size="row"`.

## Uso
```tsx
import Link from "next/link";

import { PanelButton } from "@/components/eui/buttons/PanelButton";

<PanelButton icon={Building2} tone="purple" title="Nombre" description={site.name} onClick={openName} />
<PanelButton icon={ShieldCheck} tone="green" title="Requisitos para asignaciones" render={<Link href={href} />} />
```

## Props
- `title`: el nombre del ajuste o la acción.
- `description`: siempre texto, opcional (ej. el valor actual).
- `icon`: ícono de `lucide-react` en una ficha a la izquierda, opcional.
- `tone`: color de la ficha del ícono, los mismos de [Badge](Badge.md): `neutral` (default), `primary`, `purple`, `blue`, `teal`, `green`, `lime`, `orange`, `amber`, `violet` o `destructive`. `destructive` pinta también el título de rojo.
- `render`: con `<Link>` es un enlace, como `Button`.
- El resto (`onClick`, `disabled`, `className`…) va al `Button`.
