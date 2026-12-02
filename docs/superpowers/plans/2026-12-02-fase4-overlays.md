# EUI Preact · Fase 4: overlays — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Portar a Preact, sobre Zag:
- los hooks de «atrás cierra»: `useCloseOnBack` y `useDialogRootCloseOnBack`;
- Dialog, Sheet, AppDialog, AppDialogFooter, AppSheet, ConfirmDialog y FeedbackDialog;
- Tooltip e IconButton;
- Menu;
- Command.

**Architecture:**
- Mismo patrón que la fase 3: máquina de Zag en la raíz, `api` compartido por contexto, y las partes con `mergeProps` y las clases de React.
- **Contenido de los popups:** va en `Portal` y usa `@zag-js/presence`, para que la animación de salida (`data-closed:animate-out`) se vea antes de desmontar. base-ui hace lo mismo.
- **Atributos:** se añaden los de base-ui que leen las clases: `data-open`/`data-closed`, `data-side`/`data-align`, `data-highlighted`, `data-disabled`, `data-popup-open`. Antes de portar, listarlos con `grep -oE "data-[a-z-]+" <fichero React> | sort -u`.

**Tech Stack:** `@zag-js/dialog`, `@zag-js/presence`, `@zag-js/tooltip`, `@zag-js/menu` y `@zag-js/combobox` (1.49.0), más lo de las fases 2 y 3.

**Referencias:**
- Spec: `docs/superpowers/specs/2026-12-02-eui-preact-design.md`.
- Reglas de port: `docs/superpowers/plans/2026-12-02-fase2-base-preact.md`.
- Patrón de test y tabla de atributos: `docs/superpowers/plans/2026-12-02-fase3-formularios.md`.

## Lecciones de las fases 2 y 3 (aplicarlas)

- **Zag 1.49 y los `style` en línea:** pone `style` en línea en partes ocultas y en algunas raíces. Se quitan y se usan clases (por ejemplo `sr-only`), porque el SSR no puede llevar `style=`. Los estilos de posición del contenido sí se aplican, ya que el contenido solo existe en el cliente.
- **`aria-labelledby`/`aria-describedby` de Zag:** apuntan a las partes `title`/`label`/`description` aunque no estén pintadas. Hay que emitirlos solo si la parte existe. Para saberlo, cada parte (`DialogTitle`, `DialogDescription`) se registra en el contexto al montarse.
- **jsdom:** `tests/preact/setup.ts` ya simula `ResizeObserver`, `scrollTo` y `scrollIntoView`. Si falta algo más (por ejemplo `matchMedia`), se añade ahí.
- **Tiempos:** Zag procesa los eventos en microtareas, así que se espera con `vi.waitFor`. Los desmontajes van en `act`. Los espías se restauran con `mockRestore`.
- **Script de paridad:** `C:\Users\esori\AppData\Local\Temp\claude\46c0393120ceae8e\87855507-afdf-499d-a702-eb7b1f0c7d39\scratchpad\parity.sh`.
- **Riesgo pendiente de la fase 2:** ahora `flush()` ejecuta su código al momento. Hay que probarlo de verdad en esta fase: el foco inicial al abrir y su vuelta al trigger al cerrar. Si falla, el arreglo va en `registry/preact/zag` y se explica en el informe.

## Tests obligatorios de un overlay (además del patrón de la fase 3)

- **SSR:** solo el trigger, sin contenido y sin `style=`.
- **Abrir y foco:** el contenido aparece en `document.body` y el foco pasa dentro (el primer enfocable o el contenido).
- **Cerrar:** Escape cierra y el foco **vuelve al trigger**. Clic fuera cierra en Dialog, Sheet, Menu y Tooltip; en Dialog solo si la versión React lo permite.
- **Modales (Dialog y Sheet):**
  - el foco queda atrapado, porque Tab desde el último elemento vuelve al primero;
  - `role="dialog"` y `aria-modal="true"`;
  - el título enlazado con `aria-labelledby`.
- **Animación de salida:** al cerrar, el contenido sigue montado con `data-closed` hasta que termina la animación. En jsdom no hay animaciones, así que se comprueba que se desmonta.
- **Modo controlado:** `open` + `onOpenChange` con la firma de React `(open, details)`.
- **Axe:** sin violaciones, abierto (sobre `document.body`, con la regla `region` desactivada, como en el test del Select).

---

### Task 1: Hooks de «atrás cierra»

**Files:**
- Create: `registry/preact/hooks/useCloseOnBack.ts`, `registry/preact/hooks/useDialogRootCloseOnBack.ts`
- Test: `tests/preact/hooks/closeOnBack.test.tsx`

**`useCloseOnBack`:** port directo (hooks de `preact/hooks`). Usa el historial del navegador; la lógica global (`historyEntries`, `popstate`) se copia sin cambios.

**`useDialogRootCloseOnBack`:**
- En React recibe `{ open, defaultOpen, onOpenChange, actionsRef }` y cierra con `actionsRef.current.close()` de base-ui.
- Zag no tiene `actionsRef`: el hook devuelve las mismas props y cierra llamando a un `close` que la raíz del Dialog le pasa.
- Firma: `useDialogRootCloseOnBack({ open, defaultOpen, onOpenChange, actionsRef }, close: () => void)`.
- `actionsRef`, si llega, se rellena con `{ close }` para mantener la API pública del Dialog. Documentar la diferencia en el JSDoc.

- [ ] **Step 1: Tests** (con `history` de jsdom):
  - Abrir hace `pushState`.
  - `history.back()` (con `popstate`) llama al cierre.
  - Cerrar a mano no deja la entrada activa: un `back` posterior no vuelve a llamar.
  - Dos abiertos anidados se cierran en orden con dos `back`.

  Leer el original completo para cubrir sus casos comentados (salto programático, entradas inactivas).
- [ ] **Step 2: Portar.** Tests, typecheck y paridad.
- [ ] **Step 3: Commit** `feat(preact): hooks para cerrar con el botón atrás`

---

### Task 2: Dialog y Sheet

**Files:**
- Create: `registry/preact/overlays/Dialog.tsx`, `registry/preact/overlays/Sheet.tsx`
- Test: `tests/preact/overlays/dialog.test.tsx`, `tests/preact/overlays/sheet.test.tsx`
- `npm i -D @zag-js/dialog@1.49.0 @zag-js/presence@1.49.0`

**Dialog:**
- `Dialog` (raíz):
  - `useMachine(dialog.machine, { id, open, defaultOpen, onOpenChange: ({ open }) => onOpenChange?.(open, { reason }) })`;
  - con el mismo `useDialogRootCloseOnBack` que React, al que pasa `close = () => api.setOpen(false)`;
  - comparte el `api` por contexto.
- `DialogTrigger`: `api.getTriggerProps()` y `data-slot`; acepta `render` (`useRender`) como la versión de base-ui.
- `DialogContent`:
  - `<Portal>` con `presence`:
    - el backdrop `getBackdropProps()` lleva `data-slot="dialog-overlay"` y siempre se pinta, igual que el `forceRender` del original;
    - el positioner es `getPositionerProps()`;
    - el contenido `getContentProps()` lleva `data-slot="dialog-content"`.
  - Las clases son las de React. `data-open`/`data-closed` salen del estado de presence.
- `DialogTitle`/`DialogDescription`: `getTitleProps`/`getDescriptionProps`, con registro en el contexto (ver Lecciones).
- Exports adicionales del fichero React: portarlos todos.
- `onOpenChange`: la firma pública es `(open: boolean, details?: { reason?: string })`. Zag no da razón, así que `details` queda `{}`. Documentarlo.
- **Diálogos anidados** (diálogo sobre hoja): los dos van a `document.body`; el último abierto queda encima (`z-[60]` del original). Escape cierra solo el de arriba.

**Sheet:** igual sobre `dialog`. Lleva sus variantes (`side`), el botón ✕ (`SheetClose` = `api.getCloseTriggerProps()`) y `SheetHeader`/`Body`/`Footer`/`Title`/`Description`. Leer el original completo.

- [ ] **Step 1: Tests:**
  - los obligatorios;
  - dialog dentro de sheet: Escape cierra solo el dialog y el foco vuelve a la hoja;
  - `history.back()` cierra el abierto.
- [ ] **Step 2: Portar.**
- [ ] **Step 3: Commit** `feat(preact): Dialog y Sheet con Zag`

---

### Task 3: Composiciones de diálogo

**Files:**
- Create en `registry/preact/overlays/`: `AppDialog.tsx`, `AppDialogFooter.tsx`, `AppSheet.tsx`, `ConfirmDialog.tsx`, `FeedbackDialog.tsx`
- Test: `tests/preact/overlays/composiciones.test.tsx`

Se portan directamente sobre los Dialog y Sheet de la Task 2. `AppSheet` importa `IconButton`, así que la Task 4 va antes que esta.

- [ ] **Step 1: Tests:**
  - un caso SSR/axe/`data-slot` por export;
  - `ConfirmDialog`: confirmar llama a la acción y cierra; cancelar cierra sin llamar; si pide escribir un texto de confirmación (ver `TextField` en el original), el botón queda deshabilitado hasta que coincide;
  - `FeedbackDialog`: muestra su variante y cierra;
  - `AppSheet`: título, cuerpo y ✕ cierra.
- [ ] **Step 2: Portar**, con paridad.
- [ ] **Step 3: Commit** `feat(preact): diálogos y hojas compuestos`

---

### Task 4: Tooltip e IconButton

**Files:**
- Create: `registry/preact/overlays/Tooltip.tsx`, `registry/preact/buttons/IconButton.tsx`
- Test: `tests/preact/overlays/tooltip.test.tsx`
- `npm i -D @zag-js/tooltip@1.49.0`

**Tooltip:**
- Exports y props de React: leer el fichero. Si tiene `TooltipProvider` (retraso compartido), Zag lo resuelve con `openDelay`/`closeDelay` por máquina; el Provider pasa esos valores por contexto.
- **Comportamiento:**
  - abre con hover tras el retraso y con foco de teclado al momento;
  - cierra con Escape, al salir y al perder el foco;
  - `role="tooltip"` y el trigger con `aria-describedby`.

**IconButton:** port directo (Button + Tooltip con el `label`). El botón lleva `aria-label`.

- [ ] **Step 1: Tests:**
  - con foco, el tooltip aparece y lleva `role="tooltip"`;
  - Escape lo cierra;
  - con hover, aparece tras `openDelay` (`vi.useFakeTimers()`);
  - `IconButton`: nombre accesible igual a `label`, el tooltip muestra el label, SSR sin `style=` y sin el tooltip.
- [ ] **Step 2: Portar.**
- [ ] **Step 3: Commit** `feat(preact): Tooltip e IconButton con Zag`

---

### Task 5: Menu

**Files:**
- Create: `registry/preact/overlays/Menu.tsx`
- Test: `tests/preact/overlays/menu.test.tsx`
- `npm i -D @zag-js/menu@1.49.0`

**Exports:** `Menu`, `MenuTrigger`, `MenuContent` (`side`/`align`/`sideOffset`/`alignOffset`), `menuItemVariants`, `MenuItem`, `MenuLinkItem`, `MenuGroup`, `MenuGroupLabel` y `MenuSeparator`.

**Partes:**
- `MenuItem`: `getItemProps({ value })`. El `value` se genera con `useId` si no llega. `onClick` del consumidor = `onSelect`.
- `MenuLinkItem`: un `<a>` con `getItemProps` (Zag admite ítems enlace: Enter navega).

**Comportamiento:**
- abre con clic, Enter, Espacio y flecha abajo (al primer ítem) o flecha arriba (al último);
- flechas, Home/End y búsqueda al teclear;
- Enter o clic ejecuta y cierra;
- Escape cierra y devuelve el foco;
- Tab cierra.

- [ ] **Step 1: Tests:**
  - los obligatorios;
  - el teclado anterior;
  - un ítem deshabilitado no se ejecuta y se salta;
  - `MenuLinkItem` es un `<a href>` con `role="menuitem"`.
- [ ] **Step 2: Portar.**
- [ ] **Step 3: Commit** `feat(preact): Menu con Zag`

---

### Task 6: Command

**Files:**
- Create: `registry/preact/overlays/Command.tsx`
- Test: `tests/preact/overlays/command.test.tsx`
- `npm i -D @zag-js/combobox@1.49.0`

**Origen:** en React, `Command` es un `Autocomplete` de base-ui en línea y siempre abierto (`inline open`), con `autoHighlight`. Los ítems vienen de los hijos. Leer el fichero y `docs/Command.md` para saber cómo filtra.

**Port:**
- Usa `combobox` con `open: true`, sin cerrarse al elegir.
- La colección se deriva de los `CommandItem` hijos con el mismo recorrido que el Select de la fase 3. Reutilizarlo: si el código es igual, extraerlo a `registry/preact/utils/collectItems.ts` y que el Select lo use también.
- El filtrado por texto se hace igual que en React.
- `CommandEmpty` se muestra si no queda ninguno.
- `CommandDialog` envuelve el Command en el Dialog de la Task 2.

**Comportamiento:**
- escribir filtra;
- las flechas mueven `data-highlighted`;
- Enter ejecuta el ítem resaltado;
- `autoHighlight` resalta el primero.

- [ ] **Step 1: Tests:**
  - filtrar;
  - vacío;
  - flechas y Enter;
  - `CommandDialog` abre, filtra y cierra con Escape;
  - axe.
- [ ] **Step 2: Portar.** Si se extrajo `collectItems`, los tests del Select deben seguir pasando.
- [ ] **Step 3: Commit** `feat(preact): Command con Zag`

---

### Task 7: Cierre de la fase

- [ ] `npm test` y `npm run typecheck` en verde.
- [ ] **Proyecto Preact vacío** (scratchpad): `init --framework preact` + `add confirm-dialog app-sheet menu command icon-button`, con todos los paquetes declarados.
  - Se copian `zag/`, `hooks/` y las dependencias.
  - No aparece nada de `react`, `@base-ui` ni `lucide-react`.
- [ ] Revisión independiente de la fase y arreglo de lo que encuentre.
- [ ] Sin push.

**Orden de ejecución:** 1 → 2 → 4 → 3 → 5 → 6.
