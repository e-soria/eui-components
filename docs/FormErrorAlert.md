---
type: component
component: FormErrorAlert
source: panel/src/components/eui/feedback/FormErrorAlert.tsx
---

# FormErrorAlert

Mensaje de error en rojo con ícono: el de un campo (lo muestra [FieldFooter](FieldFooter.md)) o el de un formulario entero (ej. el error de la API al guardar). Con `message` vacío o `null` no pinta nada.

Lleva `role="alert"`: el lector de pantalla lo anuncia en cuanto aparece, porque un error llega por lo que la persona acaba de hacer. Con varios campos rechazados a la vez se anuncia cada uno; es a propósito: oír un error dos veces cuesta segundos y no oírlo cuesta el envío.

## Uso
```tsx
import { FormErrorAlert } from "@/components/eui/feedback/FormErrorAlert";

<FormErrorAlert message={submitError} />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `message` | `string \| null` | — | Texto del error; siempre texto. |
