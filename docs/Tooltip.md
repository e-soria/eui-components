---
type: component
component: Tooltip
source: panel/src/components/eui/overlays/Tooltip.tsx
---

# Tooltip

Globo con un texto corto que aparece al pasar el mouse o enfocar un elemento, sobre el `Tooltip` de base-ui. Fondo `foreground` y texto `background` (contraste invertido), con flecha.

## Uso
```tsx
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/eui/overlays/Tooltip";

<Tooltip>
  <TooltipTrigger render={<Button variant="ghost">Atajos</Button>} />
  <TooltipContent>Ctrl + B</TooltipContent>
</Tooltip>
```

Para un botón de solo ícono se usa la prop `tooltip` de [IconButton](IconButton.md), que ya lo arma.

## Props
`TooltipContent`: `side` (`top` por defecto), `sideOffset`, `align`, `alignOffset` y `className`. La demora la comparte el `Tooltip.Provider` de base-ui que monte la app, si lo hay.

## Preact
- La demora va en la raíz: `delay` (al abrir con el mouse, 600 ms por defecto, como base-ui) y `closeDelay` (0 ms). No hay `Tooltip.Provider`: el paso inmediato entre tooltips seguidos lo hace Zag solo.
- Con el foco solo se abre si llega por teclado.
- `onOpenChange(open, details)`: `details` llega como `{}`.
