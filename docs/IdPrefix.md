---
type: component
component: IdPrefix
source: registry/preact/utils/useStableId.ts
---

# IdPrefix

Solo en Preact. Prefijo para los ids que generan los componentes (los de cada campo y los de las máquinas de Zag, que enlazan `aria-labelledby`, `aria-controls`…).

`useId` de Preact numera según la posición en el árbol de cada raíz, así que dos raíces de la misma página (dos islas de Astro) generan los mismos ids y el ARIA apunta al elemento equivocado. Un contador global no sirve, porque el id tiene que coincidir entre el servidor y el cliente. Por eso cada raíz lleva su prefijo, como hacen React Aria y Radix con varias raíces.

## Uso
```tsx
import { IdPrefix } from "@/components/eui/utils/useStableId";

// Una isla de la página
export const Filtros = () => (
  <IdPrefix value="filtros-">
    …
  </IdPrefix>
);
```

Cada isla con un `value` distinto. Con una sola raíz en la página no hace falta.

## API
- `IdPrefix`: `value` (el prefijo) y `children`.
- `useStableId()`: el hook que usan los componentes en lugar de `useId`; devuelve el prefijo más el `useId` de Preact. Sirve también para los ids de los componentes del proyecto.
