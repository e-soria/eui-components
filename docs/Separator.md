---
type: component
component: Separator
source: panel/src/components/eui/separator/Separator.tsx
---

# Separator

Línea divisoria horizontal de 1 px que se desvanece hacia los bordes, sobre el `Separator` de base-ui (`role="separator"`). Separa bloques de un formulario o de una hoja.

## Uso
```tsx
import { Separator } from "@/components/eui/separator/Separator";

<Separator />
```

## Props
Las del `Separator` de base-ui. `className` se une a las clases base.

## Preact
Es un `<div role="separator">` nativo con `aria-orientation` y `data-orientation`, lo mismo que pinta el de base-ui. Acepta `orientation` y las props de un `<div>`.
