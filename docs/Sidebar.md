---
type: component
component: Sidebar
source: panel/src/components/eui/sidebar/Sidebar.tsx
---

# Sidebar

La columna de navegación de una app: fija a la izquierda desde `md` y una hoja por debajo. Con `collapsible="icon"` se pliega a solo sus íconos, y entonces cada enlace enseña su nombre en un tooltip. Es el `Sidebar` de shadcn llevado a EUI con la misma API, así que un proyecto que usa el de shadcn cambia solo los imports.

Al plegar solo se anima el ancho: los textos van en una línea y se recortan, y los títulos de grupo se desvanecen cediendo su alto, así que nada se parte en dos líneas ni salta. Con «reducir movimiento» no se anima.

## Uso
```tsx
import Link from "next/link";
import { cookies } from "next/headers";

import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from "@/components/eui/sidebar/Sidebar";
import { SIDEBAR_COOKIE_NAME } from "@/components/eui/sidebar/sidebarCookie";

// Layout del servidor: lee la cookie para pintar la columna como se dejó, sin salto al cargar.
const isOpen = (await cookies()).get(SIDEBAR_COOKIE_NAME)?.value !== "false";

<SidebarProvider defaultOpen={isOpen}>
  <Sidebar collapsible="icon">
    <SidebarHeader><Logo /></SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Plugin</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<Link href="/releases" />} isActive={isCurrent} tooltip="Releases">
                <Cpu />
                <span>Releases</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>

  {/* Con el <header> de la página dentro, como <div> y con el <main> dentro. */}
  <SidebarInset render={<div />}>
    <header>…<SidebarTrigger /></header>
    <main>{children}</main>
  </SidebarInset>
</SidebarProvider>
```

## Piezas
- `SidebarProvider`: la raíz. Guarda si está abierto en la cookie `SIDEBAR_COOKIE_NAME` (`true` / `false`, una semana; en `sidebarCookie.ts`, sin `'use client'`, para que el servidor la lea), lo alterna con Ctrl/⌘+B y fija `--sidebar-width` (16rem) y `--sidebar-width-icon` (3.25rem), que se pueden cambiar con `style`. `defaultOpen`, o `open` + `onOpenChange` para controlarlo.
- `useSidebar()`: `state` (`expanded` / `collapsed`), `open`, `setOpen`, `isMobile`, `openMobile`, `setOpenMobile` y `toggleSidebar`. Un enlace dentro de la hoja de mobile la cierra con `setOpenMobile(false)`.
- `Sidebar`: la columna. `collapsible` `offcanvas` (se va del todo), `icon` (queda en íconos) o `none`; `variant` `sidebar`, `floating` o `inset`; `side` `left` o `right`; `mobileTitle` es el nombre de la hoja para el lector de pantalla (por defecto «Navegación»).
- `SidebarTrigger`: botón con `PanelLeft` que alterna la columna, o abre la hoja en mobile. `label` es su nombre accesible. Para un botón con tooltip o con otro ícono, un `IconButton` que llame a `toggleSidebar`.
- `SidebarInset`: todo lo que va a la derecha. Es un `<main>`; si dentro va el `<header>` de la página, `render={<div />}` para que el header siga siendo el de la página.
- `SidebarHeader`, `SidebarContent` (con scroll propio) y `SidebarFooter`.
- `SidebarGroup`, `SidebarGroupLabel` y `SidebarGroupContent`.
- `SidebarMenu`, `SidebarMenuItem` y `SidebarMenuButton`: el enlace, con `render={<Link />}`, `isActive` (pinta `data-active`) y `tooltip` (solo con la columna plegada). `size` `default` (44 px en mobile, 36 px desde `md`), `sm` o `lg`; `variant` `default` u `outline`.
- `SidebarMenuBadge`: un número a la derecha de un elemento, oculto al plegar.
- `SidebarMenuSub`, `SidebarMenuSubItem` y `SidebarMenuSubButton`: un submenú bajo un elemento, oculto al plegar.

Dentro de la columna, `group-data-[collapsible=icon]:` ajusta lo que cambia al plegar (un logo que se cambia por su marca, por ejemplo).

## Tema
Usa los tokens `sidebar` (fondo), `sidebar-foreground` (texto), `sidebar-accent` y `sidebar-accent-foreground` (el elemento bajo el mouse y el actual) y `sidebar-ring` (foco), definidos en `theme.css`.

No incluye, por no usarlos ningún proyecto todavía, las piezas de shadcn `SidebarRail`, `SidebarInput`, `SidebarSeparator`, `SidebarGroupAction`, `SidebarMenuAction` ni `SidebarMenuSkeleton`.

## Preact
Los anchos van en clases de `SidebarProvider` (`[--sidebar-width:16rem] [--sidebar-width-icon:3.25rem]`; en la hoja de mobile, `18rem`) y no en `style`, que la CSP estricta bloquea en el HTML del servidor. Para cambiarlos, una clase en `SidebarProvider`: `className="[--sidebar-width:20rem]"`.
