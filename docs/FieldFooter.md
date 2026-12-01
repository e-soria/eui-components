---
type: component
component: FieldFooter
source: panel/src/components/eui/inputs/FieldFooter.tsx
---

# FieldFooter

Pie de los campos de formulario: muestra el error con [FormErrorAlert](FormErrorAlert.md) si existe y, si no, la pista en gris. Sin ninguno de los dos no pinta nada. El `id` va en el texto visible para que el control lo enlace con `aria-describedby`.

## Uso
```tsx
import { FieldFooter } from "@/components/eui/inputs/FieldFooter";

<FieldFooter id={`${inputId}-footer`} error={error} hint="Solo para el acceso a la app." />
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `id` | `string` | — | Id del texto mostrado, para `aria-describedby`. |
| `error` | `string` | — | Mensaje de error; tiene prioridad sobre la pista. |
| `hint` | `ReactNode` | — | Pista cuando no hay error. |
