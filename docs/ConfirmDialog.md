---
type: component
component: ConfirmDialog
source: panel/src/components/eui/overlays/ConfirmDialog.tsx
---

# ConfirmDialog

Confirmación de una acción, armada sobre [AppDialog](AppDialog.md): ícono del tono, título, descripción, contenido opcional y los botones Cancelar y confirmar. Mientras confirma no se puede cerrar, los dos botones se deshabilitan y el de confirmar muestra un spinner. Si `onConfirm` sale bien se cierra; si lanza un error queda abierta para reintentar (el aviso del resultado lo da quien llama). Con `confirmationText` pide escribir un texto antes de habilitar la confirmación, para las acciones graves.

## Uso
```tsx
import { ConfirmDialog } from "@/components/eui/overlays/ConfirmDialog";

<ConfirmDialog
  open={isConfirmOpen}
  onOpenChange={setIsConfirmOpen}
  variant="warning"
  title="Eliminar tienda.com"
  description="Se borran su historial y sus alertas. No se puede deshacer."
  confirmLabel="Marcar como inactivo"
  onConfirm={confirmInactivation}
/>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `open`, `onOpenChange` | — | — | Control del diálogo. |
| `title`, `description` | `string` | — | Qué se confirma y su alcance. |
| `confirmLabel`, `cancelLabel` | `string` | `Confirmar`, `Cancelar` | Textos de los botones. |
| `onConfirm` | `(typedConfirmation: string) => Promise<void> \| void` | — | La acción; recibe el texto escrito en la confirmación (vacío si no hay `confirmationText`) para mandarlo al servidor. Si lanza, el diálogo queda abierto. |
| `variant` | `"default" \| "warning" \| "destructive"` | `default` | Tono: violeta, ámbar (tiene consecuencias pero no borra) o rojo (borra o no se puede deshacer). |
| `children` | `ReactNode` | — | Contenido entre el encabezado y el pie. |
| `confirmationText` | `string` | — | Texto a escribir para habilitar la confirmación. |
| `confirmDisabled` | `boolean` | `false` | Deshabilita la confirmación por una condición propia. |

Mejora para llevar a CongreDocs: `onConfirm` recibe el texto escrito en la confirmación.
