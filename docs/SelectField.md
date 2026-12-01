---
type: component
component: SelectField
source: panel/src/components/eui/inputs/SelectField.tsx
---

# SelectField

Desplegable con label, pista y error, como [TextField](TextField.md) pero para elegir una opción de una lista. Sobre el [Select](Select.md) de EUI: el error (o la pista) queda enlazado al campo con `aria-describedby` y el label lleva el sufijo `(obligatorio)` / `(opcional)`.

## Uso
```tsx
import { SelectField } from "@/components/eui/inputs/SelectField";

<SelectField
  label="Rol"
  required
  options={ROLE_OPTIONS}
  value={field.value}
  onChange={field.onChange}
  placeholder="Elige el rol"
  error={errors.role?.message}
/>
```

## Props
- `label`, `options` (`{ value, label }`), `value` (`""` o `null` = nada elegido) y `onChange`, que recibe solo valores de `options`.
- `placeholder`: texto mientras no hay nada elegido.
- `valueLabel`: texto del valor actual cuando no está entre las opciones (ej. un estado que el rol elegido ya no permite); se sigue viendo, con su error, hasta que se elija otro.
- `required`, `hideRequiredHint`, `hint`, `error`, `id`: como en `TextField`.
- `className` (el bloque) y `triggerClassName` (el campo que abre la lista, ej. su fondo).
