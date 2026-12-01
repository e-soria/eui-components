---
type: component
component: Avatar
source: panel/src/components/eui/avatar/Avatar.tsx
---

# Avatar

Círculo con las iniciales de una persona. Es decorativo (`aria-hidden`) y siempre va junto al nombre visible, o dentro de un botón con su `aria-label`.

## Uso
```tsx
import { Avatar } from "@/components/eui/avatar/Avatar";

// Nombre y apellido por separado: "AL".
<Avatar firstName="Ana" lastName="López" size="md" />

// Nombre completo en un solo campo: primera y última palabra, "Ana María López" → "AL".
<Avatar name="Ana María López" />

// Con color, y como disparador de un menú.
<MenuTrigger aria-label="Tu cuenta: Ana López" className="rounded-full">
  <Avatar name="Ana López" tone="primary" size="md" interactive />
</MenuTrigger>
```

## Props
- `name` **o** `firstName` + `lastName` (nunca los dos): de ahí salen las iniciales. Con `name`, la primera y la última palabra; una sola palabra da una sola inicial. Sin nada que leer, muestra "··".
- `tone`: `neutral` (default, el estilo monocromo: borde sutil, fondo de card) o un tono de color con fondo y borde suaves: `primary`, `purple`, `blue`, `teal`, `green`, `lime`, `orange`, `amber`, `violet`, `destructive`. Los mismos que [Badge](Badge.md).
- `size`: `sm` (32 px, default), `md` (40 px) o `lg` (48 px).
- `interactive`: para cuando el avatar va solo dentro de un botón (el disparador de un menú). El borde se enciende en el tono al pasar el mouse y queda encendido con el menú abierto (`aria-expanded`). Mira a su padre directo, así que el avatar tiene que ser hijo directo del botón.
- `className`: ajustes locales.
