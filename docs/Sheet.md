---
type: component
component: Sheet
source: panel/src/components/eui/overlays/Sheet.tsx
---

# Sheet

Hoja sobre el `Dialog` de base-ui: atrapa el foco, cierra con Escape y se monta en un portal. El botón atrás del dispositivo la cierra en lugar de navegar. Se deja siempre montada y se controla con `open`.

## Uso
```tsx
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/eui/overlays/Sheet";

<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="responsive">
    <SheetHeader><SheetTitle>Filtros</SheetTitle></SheetHeader>
    <SheetBody>…</SheetBody>
    <SheetFooter>…</SheetFooter>
  </SheetContent>
</Sheet>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `side` (`SheetContent`) | `top`, `right`, `bottom`, `left`, `responsive` | `right` | Por dónde entra. `responsive`: desde abajo en mobile y desde la derecha a partir de `lg`. |
| `showCloseButton` (`SheetContent`) | `boolean` | `true` | Muestra la ✕ arriba a la derecha. |
| `closeLabel` (`SheetContent`) | `string` | `"Cerrar"` | Nombre accesible de la ✕. |

Partes: `Sheet` (raíz), `SheetTrigger`, `SheetClose`, `SheetContent` (panel y fondo), `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody` (cuerpo con scroll) y `SheetFooter`. El panel lleva `data-side` para ajustar por lado desde afuera.

Mejora para llevar a CongreDocs: `border-border` en la base del panel, para que el borde no tome el color del texto en un proyecto sin color de borde por defecto.
