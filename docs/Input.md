---
type: component
component: Input
source: panel/src/components/eui/inputs/Input.tsx
---

# Input

Input de texto crudo sobre el `Input` de base-ui: borde, foco y estado inválido (`aria-invalid`) del tema, sin label ni mensajes. Es la base de [TextField](TextField.md); solo, se usa en buscadores y otros casos sin label.

## Uso
```tsx
import { Input } from "@/components/eui/inputs/Input";

<Input type="search" placeholder="Buscar sitio" aria-label="Buscar sitio" />
```

## Props
Las de un `<input>`. `className` se une a las clases base.

## Preact
Es un `<input>` nativo. Los cambios de texto se escuchan con `onInput`, que corre en cada tecla. `onChange` es el evento `change` nativo del DOM: en Preact solo corre al confirmar el valor (al salir del campo), no en cada tecla como el `onChange` de React.
