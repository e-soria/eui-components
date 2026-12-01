---
type: component
component: Progress
source: panel/src/components/eui/feedback/Progress.tsx
---

# Progress

Barra de progreso de 0 a 100: una pista gris y el indicador en el color de la marca, que avanza con una transición suave. Es el `Progress` de shadcn sobre el de base-ui, que pone `role="progressbar"` y `aria-valuenow`.

## Uso
```tsx
import { Progress } from "@/components/eui/feedback/Progress";

<Progress value={42} aria-label="Tiempo hasta el próximo chequeo" />

// Fina, para ir debajo de un texto
<Progress value={70} size="sm" className="max-w-36" />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `value` | `number \| null` | — | De 0 a 100. `null` la deja indeterminada. |
| `size` | `"sm" \| "md"` | `"md"` | Alto de la pista: 2 px o 4 px. |
| `className` | `string` | — | Clases de la pista (ancho, margen). |

Lleva `aria-label` cuando no hay un texto visible que diga qué mide. Con «reducir movimiento» el indicador salta sin transición.
