---
type: component
component: CheckboxField
source: panel/src/components/eui/inputs/CheckboxField.tsx
---

# CheckboxField

Checkbox con label clickeable, descripción opcional y error enlazado con `aria-describedby`. La variante `card` hace de toda la fila una tarjeta que se resalta al marcarla.

## Uso
```tsx
import { CheckboxField } from "@/components/eui/inputs/CheckboxField";

<CheckboxField label="Enviar aviso" description="Le llega un correo." checked={notify} onCheckedChange={setNotify} variant="card" />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `label` | `ReactNode` | — | Texto principal. |
| `description` | `ReactNode` | — | Texto secundario debajo. |
| `checked` | `boolean` | — | Estado. |
| `onCheckedChange` | `(checked: boolean) => void` | — | Cambio de estado. |
| `error` | `string` | — | Mensaje de error bajo el campo. |
| `disabled` | `boolean` | `false` | Deshabilita el campo. |
| `variant` | `"row" \| "card"` | `"row"` | En línea o tarjeta. |
| `id` | `string` | generado | Id del checkbox. |
| `className` | `string` | — | Clases del contenedor. |
| `controlClassName` | `string` | — | Clases del `<label>` clickeable. |
