---
type: component
component: Toast
source: registry/react/feedback/Toast.tsx
---

# Toast

Aviso breve que aparece en una esquina y se cierra solo, sobre el `Toast` de base-ui. Se pone un `Toaster` una vez en la página y se avisa con `toast()` desde cualquier sitio, también desde código que no es un componente (un `fetch`, un manejador de formulario).

## Uso
```tsx
import { Toaster, toast } from "@/components/eui/feedback/Toast";

// Una sola vez, en el layout.
<Toaster position="bottom-right" limit={3} />

// Desde cualquier sitio.
toast("Cambios guardados");
toast({ title: "No se pudo guardar", description: "Revisa la conexión", type: "error" });
const id = toast({ title: "Subiendo…", duration: 10000 });
toast.dismiss(id);
```

## API
- `toast(message | { title, description, type, duration })`: muestra un aviso y devuelve su id. `type` es `info` (por defecto), `success` o `error`; `duration`, los milisegundos hasta que se cierra (5000 por defecto).
- `toast.dismiss(id)`: lo cierra antes de tiempo.
- `Toaster`: `position` (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`; por defecto `bottom-right`), `limit` (avisos a la vez, 3), `label` (nombre de la región, «Notificaciones»), `closeLabel` («Cerrar») y `className`.

## Accesibilidad
- Los avisos se leen en una región en vivo cortés; un `error` interrumpe (`assertive`).
- Con el mouse encima o el foco dentro, el tiempo se pausa. Escape o el botón de cerrar cierran el aviso enfocado.
- La entrada y la salida animan opacidad y desplazamiento; con `prefers-reduced-motion` no hay transición.
- El color del ícono sale de `--toast-tone` (`--blue-color`, `--green-color` o `--destructive`, según el tipo).

## Preact
- Sobre `@zag-js/toast`, con la misma API. El `Toaster` no pinta nada en el servidor: la región aparece al montarse en el cliente, sin `style`.
- Cada aviso es `role="status"` (`role="alert"` si es un error) dentro de la región; el atajo Alt+T de Zag lleva el foco a la región.
- `limit`: los avisos que pasan del límite esperan en cola y aparecen al cerrarse otros. En React, base-ui oculta los más viejos (`data-limited`).
