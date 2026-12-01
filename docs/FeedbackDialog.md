---
type: component
component: FeedbackDialog
source: panel/src/components/eui/overlays/FeedbackDialog.tsx
---

# FeedbackDialog

Resultado de algo que ya terminó, armado sobre [AppDialog](AppDialog.md): ícono del tono, título, descripción, detalle opcional y un solo botón que lo cierra, con el foco puesto en él al abrir. Al cerrarse, el foco vuelve a lo que estaba enfocado antes (la acción que lo provocó).

**Antes o después.** [ConfirmDialog](ConfirmDialog.md) pregunta **antes** de hacer algo y tiene dos botones; `FeedbackDialog` cuenta **después** cómo salió y solo se cierra. Para un resultado que no necesita frenar a la persona (un «Guardado.» de rutina) basta un aviso en línea o una región `role="status"`: este diálogo es para resultados que hay que leer.

## Uso
```tsx
import { FeedbackDialog } from "@/components/eui/overlays/FeedbackDialog";

<FeedbackDialog
  open={isResultOpen}
  onOpenChange={setIsResultOpen}
  tone="destructive"
  title="No se pudo enviar"
  description="El servidor rechazó la petición."
>
  <p>Revisa la conexión y vuelve a intentarlo.</p>
</FeedbackDialog>
```

## Props
| Prop | Tipo | Por defecto | Qué hace |
|---|---|---|---|
| `open`, `onOpenChange` | — | — | Control del diálogo. |
| `tone` | `"success" \| "warning" \| "destructive" \| "info"` | `info` | Color y ícono: verde (salió bien), ámbar (quedó a medias), rojo (falló) o el de marca (solo informa). |
| `title`, `description` | `string` | — | Qué pasó, en una línea y en su detalle corto. |
| `children` | `ReactNode` | — | Detalle bajo el encabezado (ej. qué revisar). |
| `closeLabel` | `string` | `Entendido` | Texto del botón. |
| `icon` | `LucideIcon` | según el tono | Reemplaza al ícono: `CheckCircle2`, `AlertTriangle`, `XCircle` o `Info`. |
| `autoCloseMs` | `number` | — | Se cierra solo tras ese tiempo, con una barra que cuenta atrás bajo el botón. |

## Cierre automático
Con `autoCloseMs`, una barra del color del tono se vacía bajo el botón y el diálogo se cierra al terminar; el botón, Esc y el fondo lo siguen cerrando antes. La cuenta **se pausa** mientras el puntero está sobre el diálogo (para leer con calma) y mientras la pestaña está oculta (nadie se pierde el resultado por cambiar de pestaña).

La barra va con Web Animations, no con CSS: la animación marca el tiempo, y la regla global de movimiento reducido acortaría una animación CSS a nada. Con movimiento reducido la barra no se ve, pero el tiempo corre igual.

Úsalo solo en resultados que se entienden de un vistazo, como un éxito. Un error o un aviso con qué revisar se queda abierto hasta que la persona lo cierra: un diálogo que desaparece mientras se lee no deja volver a leerlo.

```tsx
<FeedbackDialog
  open={isResultOpen}
  onOpenChange={setIsResultOpen}
  tone="success"
  title="Guardado"
  description="Los cambios ya están publicados."
  autoCloseMs={5000}
/>
```
