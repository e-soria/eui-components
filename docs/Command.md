---
type: component
component: Command
source: panel/src/components/eui/overlays/Command.tsx
---

# Command

Una lista de opciones con buscador: filtra al escribir, se recorre con las flechas y Enter elige la resaltada. `CommandDialog` la pone en un diálogo arriba de la pantalla: la paleta que se abre con Ctrl/⌘+K. Los nombres son los del `Command` de shadcn, pero va sobre el `Autocomplete` de base-ui en línea, sin `cmdk`.

## Uso
```tsx
import { Command, CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/eui/overlays/Command";

<CommandDialog open={isOpen} onOpenChange={setIsOpen} title="Buscar un sitio">
  <Command items={sites} itemToStringValue={(site) => `${site.name} ${site.url}`}>
    <CommandInput placeholder="Nombre o dirección del sitio" />
    <CommandEmpty>Ningún sitio coincide.</CommandEmpty>
    <CommandList>
      {(site: Site) => (
        <CommandItem key={site.id} value={site} onClick={() => openSite(site.id)}>
          <Globe />
          <span className="truncate">{site.name}</span>
          <CommandShortcut>{site.url}</CommandShortcut>
        </CommandItem>
      )}
    </CommandList>
  </Command>
</CommandDialog>
```

El atajo de teclado lo pone quien la usa: un `keydown` en `window` que abra el diálogo con Ctrl/⌘+K.

## Piezas
- `Command`: la raíz. `items` son las opciones y `itemToStringValue` el texto contra el que se filtra cada una. Resalta siempre la primera que coincide, así Enter elige sin tocar las flechas.
- `CommandInput`: el campo que filtra, con su lupa.
- `CommandList`: la lista, con scroll propio; como hijo, una función que dibuja cada opción.
- `CommandItem`: una opción. `value` es la opción misma y `onClick` corre al tocarla y al pulsar Enter con ella resaltada.
- `CommandEmpty`: lo que se ve cuando nada coincide.
- `CommandShortcut`: texto secundario a la derecha de una opción (un atajo, una dirección).
- `CommandDialog`: el diálogo. `title` (y `description`, opcional) lo nombran para el lector de pantalla sin verse; `open`, `defaultOpen` y `onOpenChange` como en `Dialog`.

Una opción mide 44 px en mobile y 36 px desde `lg`, como las de `Menu`, y se resalta con el mismo `highlight`.

## Preact
- Va sobre el `combobox` de Zag en línea y siempre abierto: no se cierra al elegir ni guarda lo elegido.
- `Command` acepta `items`, `itemToStringValue`, `filter` (por defecto «contiene», sin mayúsculas ni acentos, como base-ui), `value` / `defaultValue` / `onValueChange` (lo escrito en el buscador), `autoHighlight` y `loopFocus` (sí por defecto); no el resto de props del `Autocomplete` de base-ui.
- El `value` de cada `CommandItem` tiene que ser una de las opciones de `items`; si no, lanza un error.
- Escape y el clic fuera los recibe el diálogo o la hoja que lo contiene.
