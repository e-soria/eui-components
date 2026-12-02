# EUI Preact · Fase 3: formularios con máquina — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Portar a Preact estos componentes de formulario, con Zag como base del comportamiento:
- Checkbox y CheckboxField
- Switch y SwitchField
- ChipGroup
- SegmentedControl
- Select y SelectField

**Architecture:**
- **Base de cada componente:**
  - `useMachine(<zag>.machine, props)` + `<zag>.connect(service, normalizeProps)` del adaptador `registry/preact/zag`.
  - Las partes de un componente compuesto (Select) comparten el `api` por un contexto interno.
  - EUI pone clases, `cva` y `data-slot`; Zag pone ARIA, eventos y estado. Se combinan con `mergeProps`.
- **Clases:** iguales a las de React. Como esas clases leen los atributos de datos de base-ui (`data-checked`, `data-unchecked`, `data-disabled`, `data-popup-open`…), cada componente **añade esos mismos atributos** a partir del estado de Zag (ver «Atributos de estado»).

**Tech Stack:**
- `@zag-js/checkbox`, `@zag-js/switch`, `@zag-js/toggle-group` y `@zag-js/select` (1.49.0).
- Lo de la fase 2: Vitest, axe, `renderSSR`, el adaptador y `useRender`.

**Spec:** `docs/superpowers/specs/2026-12-02-eui-preact-design.md`. Reglas de port: las de `docs/superpowers/plans/2026-12-02-fase2-base-preact.md`, que siguen vigentes.

## Lecciones de la fase 2 (aplicarlas)

- **Resolución de `../utils/cn`:** desde `registry/preact` lo resuelven el plugin de Vitest y `rootDirs` de tsconfig. No hay que tocar nada.
- **Tipos de Preact:**
  - Si la unión de `className` de Preact confunde la inferencia, usar `mergeProps<Record<string, any>>`.
  - `id` y `required` se tipan como `string`/`boolean` planos cuando van a `FieldLabel`.
- **Eventos de texto:** `onInput`, no `onChange`.
- **Desmontaje en tests:** `act(() => unmount())`, porque Preact 11 difiere la limpieza de efectos.
- **Script de paridad:** `C:\Users\esori\AppData\Local\Temp\claude\46c0393120ceae8e\87855507-afdf-499d-a702-eb7b1f0c7d39\scratchpad\parity.sh` compara exports y clases. Ejecutarlo en cada tarea; si no existe, recrearlo a partir de la fase 2, Task 5, Step 3.
- **Switch de Zag 1.49:** el input oculto es `type="checkbox"` sin `role="switch"`. Nuestro `Switch` añade `role="switch"`.

## Atributos de estado (equivalencia base-ui → Zag)

| base-ui (lo que leen las clases) | Se calcula desde |
|---|---|
| `data-checked` / `data-unchecked` | `api.checked` (checkbox, switch) |
| `data-indeterminate` | `api.indeterminate` |
| `data-disabled` | `api.disabled` |
| `data-pressed` (chip) | `api.getItemState({ value }).pressed` (toggle-group) |
| `data-popup-open` (trigger del Select) | `api.open` |
| `data-selected`, `data-highlighted` (item del Select) | `api.getItemState({ item })` |
| `data-side`, `data-align` (popup) | lo da Zag en `getContentProps`/`getPositionerProps` como `data-placement`; derivar `data-side` = parte antes de `-` y `data-align` = `start`/`end`/`center` |

**Cómo elegir:** las clases de React mandan. Antes de portar, listar los `data-*` que usan con `grep -oE "data-[a-z-]+" registry/react/inputs/<X>.tsx | sort -u`, y garantizar que cada uno se emite. Un test por componente comprueba los atributos en los dos estados (marcado y desmarcado, abierto y cerrado).

## Patrón de test por componente

1. **SSR:** `renderSSR` sin `style=` y con el `data-slot` de React. Los popups no aparecen en el SSR.
2. **Axe:** sin violaciones, cerrado y, si aplica, abierto.
3. **Teclado y ratón:** se prueba lo que define WAI-ARIA para el patrón:
   - checkbox y switch: Espacio y clic;
   - toggle-group y radiogroup: flechas, Home y End;
   - select: Enter, Espacio, flechas, búsqueda al teclear, Escape y clic fuera.
4. **Modo controlado:** la prop manda y el callback avisa con la misma firma que en React.
5. **Atributos de estado:** los de la tabla anterior.

Zag procesa los eventos en microtareas, así que después de cada `fireEvent` se espera con `await vi.waitFor(...)`.

---

### Task 1: Checkbox y CheckboxField

**Files:**
- Create: `registry/preact/inputs/Checkbox.tsx`, `registry/preact/inputs/CheckboxField.tsx`
- Test: `tests/preact/inputs/checkbox.test.tsx`
- `npm i -D @zag-js/checkbox@1.49.0`

**Checkbox (crudo):**
- **Estructura:** `<label {...api.getRootProps()}>` con:
  - `<span data-slot="checkbox" …clases de Root… {...api.getControlProps()}>`, que lleva dentro el indicador `<span data-slot="checkbox-indicator">` con `CheckIcon` de lucide-preact (solo si está marcado; en base-ui el Indicator no se monta desmarcado);
  - `<input {...api.getHiddenInputProps()} />`.
- **Root:** base-ui pinta un `<span role="checkbox">` con foco. Zag pone el foco y el rol en el input oculto. Se acepta la estructura de Zag, porque es el estándar de Ark. Las clases de Root (`focus-visible:`, `aria-invalid:`, `data-checked:`) se aplican al control.
  - Para que `focus-visible` siga funcionando, se usa el `data-focus-visible` que Zag pone en el control: las clases `focus-visible:…` del original se copian tal cual y se añade una variante equivalente con `data-focus-visible:`.
  - Es un cambio de clases justificado; anotarlo en el informe.
- **Props:** las de base-ui que usa EUI son `checked`, `defaultChecked`, `onCheckedChange(checked: boolean)`, `disabled`, `required`, `name`, `value`, `id`, `aria-invalid`, `className` e `indeterminate`.
  - Se traducen a Zag así: `checked` → `checked`; `onCheckedChange` → `onCheckedChange: (d) => props.onCheckedChange?.(d.checked === true)`; `id` → `ids.hiddenInput`.
  - Leer el `.d.ts` de `@zag-js/checkbox` para los nombres reales.
- **`CheckboxField`:** port directo; su `<label htmlFor>` apunta al input oculto mediante `id`.

- [ ] **Step 1: Tests** según el patrón:
  - Espacio y clic alternan el estado.
  - `onCheckedChange` recibe un `boolean`.
  - `data-checked` y `data-unchecked` en el control.
  - Con `disabled` no cambia y lleva `data-disabled`.
  - `CheckboxField`: `getByLabelText(label)` devuelve el input (`role="checkbox"`); el error queda enlazado.
- [ ] **Step 2: Portar.** Tests, typecheck y paridad. Las diferencias de clases las justifica la regla de `focus-visible`.
- [ ] **Step 3: Commit** `feat(preact): Checkbox y CheckboxField con Zag`

---

### Task 2: Switch y SwitchField

**Files:**
- Create: `registry/preact/inputs/Switch.tsx`, `registry/preact/inputs/SwitchField.tsx`
- Test: `tests/preact/inputs/switch.test.tsx`
- `npm i -D @zag-js/switch@1.49.0` (ya instalado)

**Estructura y props:** mismo planteamiento que el Checkbox:
- root `<label>`, control `<span data-slot="switch" data-size={size}>` con el thumb `<span data-slot="switch-thumb">`, e input oculto con `role="switch"`;
- props `checked`, `defaultChecked`, `onCheckedChange(boolean)`, `disabled`, `size`, `id`, `aria-invalid`;
- `data-checked`, `data-unchecked` y `data-disabled` en el control **y en el thumb** (las clases del thumb los leen).

- [ ] **Step 1: Tests** según el patrón, más:
  - `getByRole('switch')` existe;
  - `aria-checked` refleja el estado.
- [ ] **Step 2: Portar**, con paridad.
- [ ] **Step 3: Commit** `feat(preact): Switch y SwitchField con Zag`

---

### Task 3: ChipGroup

**Files:**
- Create: `registry/preact/inputs/ChipGroup.tsx`
- Test: `tests/preact/inputs/chipGroup.test.tsx`
- `npm i -D @zag-js/toggle-group@1.49.0`

**ChipGroup:**
- Usa `toggle-group` en modo simple (`multiple: false`), con `value: value ? [value] : []` y `onValueChange: ({ value }) => value[0] !== undefined && onValueChange(value[0])`. Así se respeta «tocar el elegido no lo desmarca»; comprobarlo con `deselectable: false` si la API lo ofrece.
- Cada chip usa `api.getItemProps({ value })` y añade `data-pressed` (base-ui) desde `getItemState`.
- El root y cada chip comparten el `api` por un contexto interno.
- La API pública de React es: `ChipGroup` (`ariaLabel`, `value`, `onValueChange`, `children`, `className`) y el componente de chip que exporte el fichero. Leer el resto del fichero para sus props y su `cva`.

- [ ] **Step 1: Tests:**
  - las flechas mueven el foco entre chips (foco móvil);
  - el clic selecciona;
  - un clic en el elegido no llama a `onValueChange` con vacío;
  - `aria-pressed` y `data-pressed`;
  - `value=""` deja todos sin marcar.
- [ ] **Step 2: Portar**, con paridad.
- [ ] **Step 3: Commit** `feat(preact): ChipGroup con Zag`

---

### Task 4: SegmentedControl

**Files:**
- Create: `registry/preact/inputs/SegmentedControl.tsx`
- Test: `tests/preact/inputs/segmentedControl.test.tsx`

**Port directo:** la versión React no usa base-ui; implementa a mano el patrón radiogroup con `onKeyDown`. Solo cambian los imports y los tipos (`KeyboardEvent` de Preact: `JSX.TargetedKeyboardEvent<HTMLButtonElement>`). Usa el `Button` de Preact.

- [ ] **Step 1: Tests:**
  - `role="radiogroup"` y `role="radio"`, con `aria-checked`;
  - las flechas y Home/End cambian el valor y mueven el foco, igual que el `handleOptionKeyDown` original;
  - error enlazado;
  - axe sin violaciones.
- [ ] **Step 2: Portar**, con paridad.
- [ ] **Step 3: Commit** `feat(preact): SegmentedControl`

---

### Task 5: Select y SelectField

**Files:**
- Create: `registry/preact/inputs/Select.tsx`, `registry/preact/inputs/SelectField.tsx`
- Test: `tests/preact/inputs/select.test.tsx`
- `npm i -D @zag-js/select@1.49.0`

**API pública (la de React):**
- `Select` (Root), `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem` y `SelectSeparator`, con las mismas props que exponen en React.
- Leer el fichero completo; `SelectTrigger` y `SelectContent` tienen props propias (`size`, `side`, `align`, `sideOffset`, `alignItemWithTrigger`…).

**La colección.** Zag necesita la lista de opciones al crear la máquina. base-ui las descubre al montarse, pero aquí el contenido no se monta cerrado (Portal), así que:
1. `Select` acepta la prop opcional `items`, como en base-ui. Formatos: `Array<{ value, label }>` o `Record<value, label>`. Si llega, es la colección.
2. Si no llega `items`, `Select` recorre sus `children` con `toChildArray` de forma recursiva (props `children` de cada VNode) y recoge cada `SelectItem`, con su `value`, `disabled` y como label el texto de sus hijos.
   - **Limitación:** no encuentra los `SelectItem` metidos dentro de componentes propios.
   - Hay que documentarla en un comentario JSDoc de `Select` («usa `items` si los ítems salen de un componente propio»).
3. La colección se crea con `select.collection({ items, itemToValue, itemToString, isItemDisabled })` dentro de un `useMemo` y se pasa a la máquina. Al cambiar, la máquina la recibe, porque `useMachine` sincroniza las props.

**`SelectValue`:**
- Muestra el label de la opción elegida (`api.valueAsString`) o `placeholder`.
- Si el label no se encuentra, base-ui muestra el valor crudo; aquí también.

**Props de Root:**
- `value` (string o `null`), `defaultValue`, `onValueChange(value)` (un valor, no un array: se traduce con `value: v == null ? [] : [v]` y `onValueChange: ({ value }) => props.onValueChange?.(value[0] ?? null)`);
- `disabled`, `required`, `name`, `open`, `onOpenChange` y `children`.

**`SelectContent`:**
- Usa `<Portal>` del adaptador, con `api.getPositionerProps()` y `api.getContentProps()`.
- Posicionamiento: `positioning: { placement: <side>-<align>, gutter: sideOffset }`. `alignItemWithTrigger` (base-ui) no tiene equivalente en Zag: se acepta la prop y se ignora; un comentario lo explica y la sección «Preact» de `docs/Select.md` lo anotará en la fase 7.
- Los estilos de posición que Zag devuelve en `getPositionerProps().style` se aplican en el cliente: el contenido solo existe en el cliente, así que no hay `style=` en el SSR.
- Atributos `data-side` y `data-align`: ver la tabla.

**`SelectItem`:** usa `api.getItemProps({ item })`, `getItemTextProps` y `getItemIndicatorProps` (el check de lucide-preact), con `data-selected` y `data-highlighted`.

**`select` nativo oculto:** se usa `api.getHiddenSelectProps()`.
- Si trae `style`, se quita y se pone la clase `sr-only` (spec: sin `style` en el SSR).
- Un test SSR lo comprueba.

**`SelectField`:** port directo.
- Pasa `items={options}` a `Select`: es lo más robusto y evita recorrer los hijos.
- Su `FieldLabel htmlFor` apunta al trigger: `ids: { trigger: triggerId }`.

- [ ] **Step 1: Tests** (los más importantes de la fase):
  - **SSR:** el trigger con `data-slot`, sin `style=` y sin opciones en el HTML.
  - **Abrir:**
    - Clic en el trigger abre: `aria-expanded="true"`, `data-popup-open` en el trigger y el listbox visible en `document.body`.
    - Con el foco en el trigger, Enter, Espacio y flecha abajo también abren.
  - **Con el listbox abierto:**
    - flechas y Home/End mueven `data-highlighted`;
    - Enter elige y cierra;
    - Escape cierra sin cambiar el valor;
    - un clic fuera cierra.
  - **Búsqueda al teclear:** con el trigger enfocado y cerrado, escribir la inicial de una opción la elige (comportamiento de Zag; verificar que funciona por la colección derivada de los hijos).
  - **Modo controlado:** `value` + `onValueChange` recibe un string; `SelectValue` muestra el label y no el valor.
  - **`items` frente a hijos:** las dos formas dan la misma colección.
  - **Axe:** sin violaciones, cerrado y abierto.
  - **`SelectField`:**
    - `getByLabelText(label)` devuelve el trigger;
    - el error queda en `aria-describedby`;
    - `onChange(value)` recibe el valor de la opción;
    - `valueLabel` se muestra si el valor no está entre las opciones.
- [ ] **Step 2: Portar**, con paridad.
- [ ] **Step 3: Commit** `feat(preact): Select y SelectField con Zag`

---

### Task 6: Cierre de la fase

- [ ] `npm test` y `npm run typecheck` en verde.
- [ ] **Proyecto Preact vacío** (scratchpad):
  - `init --framework preact` + `add select-field switch-field checkbox-field chip-group segmented-control`, con los paquetes declarados en `package.json`, incluidos los `@zag-js/*` de la fase;
  - comprobar que se copia `zag/` y que no aparece `react`, `@base-ui` ni `lucide-react`.
- [ ] Revisión independiente de la fase y arreglo de lo que encuentre.
- [ ] Sin push: el usuario lo sube todo al final.
