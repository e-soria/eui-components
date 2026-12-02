---
type: component
component: AppDialog
source: panel/src/components/eui/overlays/AppDialog.tsx
---

# AppDialog

Diálogo armado sobre [Dialog](Dialog.md): tarjeta centrada con el encabezado centrado (ícono en un círculo del color del tono, o `media`; título; descripción y detalle opcionales), un cuerpo libre alineado a la izquierda con scroll propio (alto máximo `85dvh`) y el pie con los botones en un [AppDialogFooter](AppDialogFooter.md). No tiene ✕: se cierra con un botón del pie, Esc, tocando afuera o con el botón atrás del dispositivo. Con `layout="plain"` el encabezado va alineado a la izquierda y sin ícono, el encabezado, el cuerpo y el pie quedan separados por líneas finas y los botones van sueltos en `footer`, alineados a la derecha: para diálogos de trabajo (subir un archivo, elegir filas de una tabla) donde el ícono sobra. Para confirmar una acción se usa [ConfirmDialog](ConfirmDialog.md) y para contar el resultado de algo que terminó, [FeedbackDialog](FeedbackDialog.md); los dos están armados sobre este.

## Uso
```tsx
import { AppDialog } from "@/components/eui/overlays/AppDialog";
import { AppDialogFooter } from "@/components/eui/overlays/AppDialogFooter";

<AppDialog
  open={open}
  onOpenChange={setOpen}
  icon={UserPlus}
  title="Agregar visitante"
  size="md"
  busy={isSaving}
  footer={
    <AppDialogFooter>
      <Button variant="outline" size="lg" onClick={() => setOpen(false)}>Cancelar</Button>
      <Button size="lg" type="submit" form={formId}>Guardar</Button>
    </AppDialogFooter>
  }
>
  <form id={formId}>…</form>
</AppDialog>
```

Variante `plain`:
```tsx
<AppDialog
  layout="plain"
  open={open}
  onOpenChange={setOpen}
  trigger={<Button>Subir archivo</Button>}
  title="Subir archivo"
  description="Los datos se leen del propio archivo."
  footer={
    <>
      <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
      <Button onClick={save}>Guardar</Button>
    </>
  }
>
  …
</AppDialog>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `open`, `onOpenChange` | — | — | Control del diálogo. Sin `open`, lo abre `trigger`. |
| `trigger` | `ReactElement` | — | Elemento que abre el diálogo (un `Button`). |
| `layout` | `"centered" \| "plain"` | `centered` | `centered`: encabezado centrado con el ícono. `plain`: alineado a la izquierda, sin ícono, partes separadas por líneas y botones a la derecha. |
| `icon` | `LucideIcon` | — | Ícono del círculo del encabezado; `plain` no lo pinta. |
| `media` | `ReactNode` | — | Reemplaza al círculo (ej. un avatar); `plain` no lo pinta. |
| `tone` | `"primary" \| "warning" \| "destructive" \| "success"` | `primary` | Color del círculo (`--app-dialog-tone`). |
| `title`, `description`, `titleDetail` | `ReactNode` | — | Textos del encabezado y detalle bajo ellos (ej. badges). |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `sm` | Ancho desde `sm`: confirmaciones, formularios, fichas, formularios muy anchos. |
| `footer` | `ReactNode` | — | Botones: dentro de un `AppDialogFooter` en `centered`, sueltos en `plain`. |
| `busy` | `boolean` | `false` | Mientras guarda, cancela los pedidos de cierre. |
| `initialFocus` | — | — | Se pasa al `DialogContent` (los formularios largos usan `false`). |
| `className` | `string` | — | Clases de la tarjeta. |
| `children` | `ReactNode` | — | Cuerpo. |

## Preact
Zag no deja cancelar un cierre, así que el `Dialog` de dentro va siempre controlado (con estado propio cuando solo llega `trigger`) y, mientras `busy`, los pedidos de cierre se ignoran. Para quien lo usa, igual que en React.
