---
type: component
component: FieldLabel
source: panel/src/components/eui/inputs/FieldLabel.tsx
---

# FieldLabel

Label de los campos de formulario: el texto más el sufijo `(obligatorio)` en rojo o `(opcional)` en gris, según `required`. Lo usan [TextField](TextField.md), [PasswordField](PasswordField.md), [TextareaField](TextareaField.md), [SegmentedControl](SegmentedControl.md) y algunos campos propios de las páginas, así el patrón vive en un solo lugar.

## Uso
```tsx
import { FieldLabel } from "@/components/eui/inputs/FieldLabel";

<FieldLabel htmlFor={inputId} required>Rol</FieldLabel>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` | — | Texto del label. |
| `htmlFor` | `string` | — | Id del control que nombra. |
| `id` | `string` | — | Para nombrar un grupo con `aria-labelledby` cuando no hay un único control. |
| `required` | `boolean` | `false` | Elige el sufijo. |
| `hideRequiredHint` | `boolean` | `false` | Oculta el sufijo. |
| `requiredHint` | `string` | `"(obligatorio)"` | Texto del sufijo obligatorio. |
| `optionalHint` | `string` | `"(opcional)"` | Texto del sufijo opcional. |
| `className` | `string` | — | Clases extra. |
