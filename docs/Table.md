---
type: component
component: Table
source: panel/src/components/eui/tables/Table.tsx
---

# Table

Tabla de datos semántica (`<table>`, `<thead>`, `<tr>`, `<th>`, `<td>`) dentro de un contenedor con scroll horizontal propio, así una tabla ancha no rompe el ancho de la página en mobile. Se arma con sus piezas, como la de shadcn: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell` y `TableCaption`. No importa nada de la app y los colores salen del tema (`--border`, `--muted`, `--foreground`, `--muted-foreground`).

## Uso
```tsx
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/eui/tables/Table";

<Table containerClassName="rounded-xl border border-border">
  <TableCaption>Asignaciones de la semana</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead scope="col">Hermano</TableHead>
      <TableHead scope="col" className="text-right">Minutos</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow aria-selected={isSelected}>
      <TableCell>Ana López</TableCell>
      <TableCell className="text-right tabular-nums">4</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## Props
- `Table`
  - `size`: `md` (default) o `sm`, más compacta para tablas con muchas filas o columnas. Va en `data-size` y las celdas se ajustan con `group-data-[size=sm]/table`.
  - `containerClassName`: clases del contenedor con scroll (ej. borde y redondeado).
  - El resto va al `<table>`.
- `TableRow`: con `aria-selected="true"` queda marcada como elegida; también se resalta al pasar el mouse.
- `TableHead`: encabezado en mayúsculas chicas, sin cortes de línea y en el color del texto (`--foreground`), como el de shadcn. Usar `scope="col"` en el `<thead>` y `scope="row"` si encabeza una fila.
- `TableCell`: el texto puede ocupar varias líneas; para una columna que no debe cortarse, `whitespace-nowrap`.
- `TableCaption`: título de la tabla para lectores de pantalla; se ve debajo de la tabla. Si no debe verse, `className="sr-only"`.
- `TableHeader`, `TableBody`, `TableFooter`: `<thead>`, `<tbody>` (la última fila sin borde) y `<tfoot>` para totales.

Para ocultar una columna en pantallas angostas se usa `hidden md:table-cell` en su `TableHead` y en sus `TableCell`.

Diferencias con la de shadcn: la densidad (`size`), el contenedor configurable (`containerClassName`), la fila elegida con `aria-selected` (en lugar del `data-state` de Radix) y las celdas que cortan línea por defecto.
