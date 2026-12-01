---
type: component
component: Dialog
source: panel/src/components/eui/overlays/Dialog.tsx
---

# Dialog

Tarjeta centrada con el fondo oscurecido, sobre el `Dialog` de base-ui: foco atrapado, Escape, tocar afuera y el botón atrás del dispositivo la cierran (`useDialogRootCloseOnBack`). No tiene ✕: se cierra con sus propios botones.

El portal va siempre a `document.body`, así un diálogo abierto desde una hoja queda por encima de ella, y el fondo se dibuja también en diálogos anidados.

## Uso
```tsx
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/eui/overlays/Dialog";

<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogTitle>Guardar cambios</DialogTitle>
    <DialogDescription>Los cambios se aplican a todos los sitios.</DialogDescription>
  </DialogContent>
</Dialog>
```

En las páginas no se usa directo: los diálogos se arman con [AppDialog](AppDialog.md) y [ConfirmDialog](ConfirmDialog.md).

## Piezas
- `Dialog`: raíz; `open`, `onOpenChange` y el resto de props de base-ui.
- `DialogTrigger`: lo abre al tocarlo (diálogos no controlados).
- `DialogContent`: la tarjeta; `className` para el ancho (`sm:max-w-*`) y el relleno, `initialFocus` y el resto de props del popup de base-ui.
- `DialogTitle`, `DialogDescription`: título (nombre accesible) y descripción.
