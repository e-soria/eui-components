---
type: component
component: TextField
source: panel/src/components/eui/inputs/TextField.tsx
---

# TextField

Campo de texto con label, ícono opcional a la izquierda, pista y error. Une [FieldLabel](FieldLabel.md) (con el sufijo `(obligatorio)` / `(opcional)`), [Input](Input.md) y [FieldFooter](FieldFooter.md). El error, o la pista si no hay error, queda enlazado al input con `aria-describedby`. Se usa para todo input de texto con label; el `Input` crudo queda para buscadores sin label.

## Uso
```tsx
import { TextField } from "@/components/eui/inputs/TextField";

<TextField
  label="Nombre"
  icon={<User className="size-4" />}
  required
  placeholder="Ej. Juan"
  error={errors.firstName?.message}
  {...register("firstName")}
/>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `label` | `ReactNode` | — | Texto del label. |
| `icon` | `ReactNode` | — | Ícono a la izquierda (`size-4`); agrega el espacio en el input. |
| `hint` | `ReactNode` | — | Pista bajo el campo; se oculta si hay error. |
| `error` | `string` | — | Mensaje de error; marca el input con `aria-invalid`. |
| `required` | `boolean` | `false` | Campo obligatorio; cambia el sufijo del label. |
| `hideRequiredHint` | `boolean` | `false` | Oculta el sufijo del label (ej. login). |
| `id` | `string` | generado | Id del input; si falta se genera con `useId`. |
| `className` | `string` | — | Clases extra del input. |

Acepta además las props de un `<input>` (incluido lo que devuelve `register` de react-hook-form).

## Preact
Las props del campo pasan al input. Los cambios de texto se escuchan con `onInput`, que corre en cada tecla. `onChange` es el evento `change` nativo del DOM: en Preact solo corre al confirmar el valor (al salir del campo), no en cada tecla como el `onChange` de React.
