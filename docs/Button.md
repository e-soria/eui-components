---
type: component
component: Button
source: panel/src/components/eui/buttons/Button.tsx
---

# Button

Botón de EUI sobre el `Button` de base-ui. `variant` elige el color y `size` el alto. Con un `render` de enlace se dibuja como enlace con el aspecto del botón, sin la semántica de botón.

## Uso
```tsx
import Link from "next/link";

import { Button } from "@/components/eui/buttons/Button";

<Button onClick={onSave}>Guardar</Button>
<Button variant="outline" size="sm" render={<Link href="/servers" />}>
  Ver servidores
</Button>
<Button variant="ghost" size="row" onClick={() => onSelect(member.id)}>…</Button>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `variant` | `primary`, `secondary`, `outline`, `ghost`, `destructive`, `destructive-solid`, `green`, `orange`, `amber`, `purple`, `blue`, `link` | `primary` | Color. `primary` lleva un brillo al pasar el mouse. |
| `size` | `xs`, `sm`, `default`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`, `row` | `default` | Alto y relleno. `row` es una fila de lista tocable entera. |
| `render` | elemento | — | Reemplaza el `<button>`; un `<Link>` o `<a>` lo vuelve enlace. |

Además acepta las props del `Button` de base-ui (`onClick`, `disabled`, `type`…). `buttonVariants` exporta las clases para quien necesite el aspecto sin el componente.
