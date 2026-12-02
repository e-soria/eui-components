---
type: component
component: Textarea
source: panel/src/components/eui/inputs/Textarea.tsx
---

# Textarea

Textarea crudo con la misma chapa que [Input](Input.md) (base-ui no trae textarea). Es la base de [TextareaField](TextareaField.md); solo, se usa cuando no hay label.

## Props
Las de un `<textarea>`. `className` se une a las clases base.

## Preact
Es un `<textarea>` nativo. Los cambios de texto se escuchan con `onInput`, que corre en cada tecla. `onChange` es el evento `change` nativo del DOM: en Preact solo corre al confirmar el valor (al salir del campo), no en cada tecla como el `onChange` de React.
