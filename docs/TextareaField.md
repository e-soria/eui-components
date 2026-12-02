---
type: component
component: TextareaField
source: panel/src/components/eui/inputs/TextareaField.tsx
---

# TextareaField

Texto largo (notas, observaciones) con label, pista y error, igual que [TextField](TextField.md) pero sobre [Textarea](Textarea.md). No admite ícono.

## Uso
```tsx
import { TextareaField } from "@/components/eui/inputs/TextareaField";

<TextareaField label="Notas" rows={3} error={errors.notes?.message} {...register("notes")} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `label` | `ReactNode` | — | Texto del label. |
| `hint` | `ReactNode` | — | Pista bajo el campo; se oculta si hay error. |
| `error` | `string` | — | Mensaje de error; marca el textarea con `aria-invalid`. |
| `required` | `boolean` | `false` | Cambia el sufijo del label. |
| `hideRequiredHint` | `boolean` | `false` | Oculta el sufijo del label. |

Acepta además las props de un `<textarea>`.

## Preact
Las props del campo pasan al input. Los cambios de texto se escuchan con `onInput`, que corre en cada tecla. `onChange` es el evento `change` nativo del DOM: en Preact solo corre al confirmar el valor (al salir del campo), no en cada tecla como el `onChange` de React.
