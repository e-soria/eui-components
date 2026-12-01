---
type: component
component: SwitchField
source: panel/src/components/eui/inputs/SwitchField.tsx
---

# SwitchField

Switch con su etiqueta: toda la etiqueta es clickeable. `row` pone el texto a la izquierda (con descripción e ícono opcionales) y el switch a la derecha; `header` es compacto, para el encabezado oscuro de una tarjeta, con el riel en blanco translúcido. Con `busy` el switch sigue enfocable pero no cambia (`readOnly` + `aria-busy`).

## Uso
```tsx
import { SwitchField } from "@/components/eui/inputs/SwitchField";

<SwitchField label="Dar acceso a la app" description="Podrá iniciar sesión." checked={grantAccess} onCheckedChange={setGrantAccess} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `label` | `ReactNode` | — | Texto de la etiqueta. |
| `checked` | `boolean` | — | Estado. |
| `onCheckedChange` | `(checked: boolean) => void` | — | Cambio de estado. |
| `variant` | `"row" \| "header"` | `"row"` | Fila de formulario o encabezado de tarjeta. |
| `description` | `ReactNode` | — | Solo `row`: descripción anunciada con `aria-describedby`. |
| `icon` | `ReactNode` | — | Solo `row`: ícono decorativo a la izquierda. |
| `busy` | `boolean` | `false` | Cambio en curso: no cambia y se ve atenuado. |
| `id` | `string` | generado | Id del switch. |
| `className` | `string` | — | Clases de la etiqueta. |
