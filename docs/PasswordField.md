---
type: component
component: PasswordField
source: panel/src/components/eui/inputs/PasswordField.tsx
---

# PasswordField

Campo de contraseña: lo mismo que [TextField](TextField.md) más un botón con el ojo para mostrar u ocultar lo escrito. El botón tiene nombre fijo ("Mostrar contraseña") y avisa su estado con `aria-pressed`.

## Uso
```tsx
import { PasswordField } from "@/components/eui/inputs/PasswordField";

<PasswordField label="Contraseña" icon={<Lock className="size-4" />} required error={errors.password?.message} {...register("password")} />
```

## Props
Las de [TextField](TextField.md) (sin `type`), más:

| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `toggleLabel` | `string` | `"Mostrar contraseña"` | Nombre del botón del ojo. |

## Preact
Las props del campo pasan al input. Los cambios de texto se escuchan con `onInput`, que corre en cada tecla. `onChange` es el evento `change` nativo del DOM: en Preact solo corre al confirmar el valor (al salir del campo), no en cada tecla como el `onChange` de React.
