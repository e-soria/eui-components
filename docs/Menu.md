---
type: component
component: Menu
source: panel/src/components/eui/overlays/Menu.tsx
---

# Menu

Menú desplegable de acciones: el de una cuenta, el de «más acciones» de una fila. Está sobre el `Menu` de base-ui, que se ocupa del teclado (flechas, la inicial de una opción para saltar a ella, Escape), del foco (entra en la primera opción y vuelve al disparador al cerrar) y de la posición (en un portal, del lado que quepa). Para elegir un valor de una lista, [Select](Select.md).

## Uso
```tsx
import { LogOut, Settings } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/eui/avatar/Avatar";
import { Menu, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuLinkItem, MenuTrigger } from "@/components/eui/overlays/Menu";

<Menu>
  <MenuTrigger aria-label="Tu cuenta: Ana López" className="rounded-full">
    <Avatar firstName="Ana" lastName="López" size="md" />
  </MenuTrigger>
  <MenuContent>
    <MenuGroup>
      <MenuGroupLabel>Ana López</MenuGroupLabel>
      <MenuLinkItem render={<Link href="/ajustes" />}>
        <Settings />
        Ajustes
      </MenuLinkItem>
      <MenuItem onClick={signOut}>
        <LogOut />
        Cerrar sesión
      </MenuItem>
    </MenuGroup>
  </MenuContent>
</Menu>
```

## Piezas
- `Menu`: la raíz. Sin `open`, se abre y se cierra solo; con `open` y `onOpenChange`, controlado.
- `MenuTrigger`: lo que lo abre. Con `render` puede ser un `Button` o un `IconButton` (`render={<IconButton … />}`); si su contenido no es texto, lleva `aria-label`.
- `MenuContent`: la lista flotante. `side` (por defecto `bottom`), `align` (por defecto `end`, alineada al borde derecho del disparador), `sideOffset` y `alignOffset`.
- `MenuItem`: una opción que hace algo (`onClick`) y cierra el menú.
- `MenuLinkItem`: una opción que navega; un `<a>` con `href`, o el `Link` del framework por `render`.
- `MenuGroup` y `MenuGroupLabel`: un grupo de opciones con su título, que no se puede elegir.
- `MenuSeparator`: la línea entre dos grupos.

`MenuItem` y `MenuLinkItem` comparten `menuItemVariants`: `variant` `default` o `destructive` (en rojo, para lo que no se deshace). Un ícono de lucide delante del texto va a 16 px y, en `default`, en el gris del texto secundario.

## Preact
- `Menu` acepta `loop` (sí por defecto): si las flechas pasan del último ítem al primero.
- `MenuItem` y `MenuLinkItem` aceptan `value` (se genera si no llega), `closeOnClick` (sí por defecto) y `label` (el texto para la búsqueda al teclear, si no es el contenido).
- `onOpenChange(open, details)`: `details` llega como `{}`.
- `onOpenChange(open, details)`: `details` siempre es `{}`; Zag no informa del motivo (`details.reason` no existe).
