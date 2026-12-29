# CRM UI Lab — Guía Maestra de Diseño, Controles, Movimiento y Auditoría para Agentes de IA

> **Propósito Dual (Desarrolladores & Agentes de IA)**  
> Este documento unifica la arquitectura visual minimalista para CRMs B2B con la ingeniería de movimiento UI/UX a 60/120 FPS y el contrato operativo de **33 controles interactivos**, **barra lateral flotante (`Glass Sidebar`)** y **5 capas de fondo ambiental (`BackgroundManager`)**.  
> - **Si eres desarrollador:** úsalo como especificación agnóstica de framework para copiar controles, adaptar tokens CSS (`:root`) y darle una piel limpia, consistente y accesible a cualquier CRM (HTML/CSS/JS puro, React, Vue, Svelte, Angular, Laravel Blade, Django, Rails, etc.).  
> - **Si eres un agente de IA:** este archivo es tu manual de reglas estrictas. Audita el repositorio objetivo contra cada sección y aplica únicamente las mejoras aprobadas sin romper lógica de negocio, eventos ni contratos de datos.

---

## Tabla de Contenidos

1. [Metodología de Investigación y Minimalismo Funcional B2B](#1-metodología-de-investigación-y-minimalismo-funcional-b2b)
2. [Geometría, Tipografía, Densidad y Superficies](#2-geometría-tipografía-densidad-y-superficies)
3. [Arquitectura CSS `@layer` y Tokens Semánticos (OKLCH + WCAG 2.2 AA + APCA)](#3-arquitectura-css-layer-y-tokens-semánticos-oklch--wcag-22-aa--apca)
4. [Ingeniería de Movimiento Productivo (7 Leyes de Oro + 8 Recetas A–H)](#4-ingeniería-de-movimiento-productivo-7-leyes-de-oro--8-recetas-ah)
5. [Superficies de Edición CRM y Validación «Reward Early, Punish Late»](#5-superficies-de-edición-crm-y-validación-reward-early-punish-late)
6. [Especificación Funcional Completa de los 33 Controles (Grupos A–F)](#6-especificación-funcional-completa-de-los-33-controles-grupos-af)
7. [Navegación Flotante (`Glass Sidebar`), Modo Cristal y 5 Capas de Lienzo](#7-navegación-flotante-glass-sidebar-modo-cristal-y-5-capas-de-lienzo)
8. [Guía de Adopción Rápida («Skin Your CRM in 3 Steps»)](#8-guía-de-adopción-rápida-skin-your-crm-in-3-steps)
9. [Protocolo de Auditoría e Implementación para Agentes de IA](#9-protocolo-de-auditoría-e-implementación-para-agentes-de-ia)
10. [Prompt Maestro Copiable para Agentes de IA](#10-prompt-maestro-copiable-para-agentes-de-ia)

---

## 1. Metodología de Investigación y Minimalismo Funcional B2B

### 1.1 Separación entre Comportamiento *Headless* y Piel Visual
Construir controles complejos de CRM (Combobox, Listbox, Modales, Drawers, Menús Contextuales) con `<div>` improvisados rompe el foco por teclado y la compatibilidad con lectores de pantalla. Toda implementación debe separar dos capas:

| Capa | Responsabilidad | Referentes Abiertos (Sin Lock-in) |
| :--- | :--- | :--- |
| **Comportamiento (*Headless*)** | Gestión de foco, *focus trap*, navegación por teclado, roles/estados WAI-ARIA 1.2, internacionalización y cancelación. | Clases ES6 propias de `CRM UI Lab` (cero dependencias) · Base UI · React Aria · Radix UI · Ark UI / Reka UI · W3C Open UI (`popover`, `commandfor`, `appearance: base-select`). |
| **Piel Visual (*Skin*)** | Tokens semánticos CSS, jerarquía de luminancia, radios, densidad, bordes, micro-animaciones y tipografía. | `@layer` CSS3 nativo · Tokens OKLCH/Hex · Twenty CRM · Frappe Espresso · Linear · Attio · shadcn/ui · coss ui. |

### 1.2 Protocolo de Investigación *Flow-First* (5 Pasos)
Antes de diseñar o rediseñar una vista operativa del CRM, valida el flujo real (no capturas estáticas aisladas):

1. **Redacta la tarea (*Job-to-be-Done*)** en una oración y la duda técnica exacta (ej. *«Un gerente filtra tratos vencidos e invita a un colaborador; ¿cómo se muestra validación sin bloquear la escritura?»*).
2. **Investiga flujos completos de escritorio (*Web*)**, descartando patrones móviles que no aplican a teclado y puntero fino.
3. **Compara de 5 a 10 referentes cruzando sectores** (fintech, gestores documentales y CRMs como Linear, Attio, Twenty o Frappe Espresso).
4. **Documenta estados marginales obligatorios**: estados vacíos (*empty states*), errores en línea, estados de carga (*skeletons*), truncado de textos largos y menús densos de configuración.
5. **Sintetiza un *Pattern Brief* de 1 página** (acción primaria única, acciones secundarias ocultas, microcopy claro y contrato de teclado) antes de escribir código.

### 1.3 Regla Anti-Trampa: Función sobre Forma
- **Nunca sacrifiques claridad operativa por estética minimalista.** Reemplazar una acción explícita (p. ej. `"Imprimir"`, `"Exportar"`, `"Guardar"`) por un icono diminuto sin etiqueta genera tickets de soporte y errores de operación.
- **Tamaños mínimos de objetivo (WCAG 2.2 Criterio 2.5.8):**
  - Mínimo absoluto en escritorio denso: **`24×24 CSS px`**.
  - Altura estándar de controles CRM: **`32px`** (`2rem`, escalada dinámicamente con `--density-scale`).
  - Superficies táctiles / móvil: **`40–44px`**.
- **Una sola acción primaria sólida por bloque o vista.** El resto se resuelve con variantes `outline`, `ghost` o destructiva sutil.

---

## 2. Geometría, Tipografía, Densidad y Superficies

### 2.1 Cuadrícula Espacial y Chrome Unificado
- **Escala base de `4px`:** `4, 8, 12, 16, 24, 32px`.
- **Altura de chrome compartida:** `48px` para topbar, cabecera de barra lateral y cabecera de drawer. Riel lateral colapsado entre `48px` y `68px`.
- **Cuadrícula responsiva con Container Queries:** usa CSS Grid de 12 columnas (`repeat(12, minmax(0, 1fr))`) y `container-type: inline-size` en rejillas y tarjetas para que los componentes se reorganicen según el espacio real disponible cuando se abre un panel lateral (`Drawer`).
- **Pirámide invertida en dashboards:**
  - Pliegue superior: **3 a 5 tarjetas KPI** (nunca más de 7 por carga cognitiva).
  - Franja media: gráficos con alto *data-ink ratio* (líneas de guía muy tenues, etiquetado directo, barras horizontales o *bullet charts* en lugar de gráficos circulares sobrecargados).
  - Base operativa: alternancia entre **Kanban** (3 datos de triaje: nombre, monto, hito/fecha) y **tabla tipada filtrable** (cabeceras fijas, acciones masivas y edición en celda).
- **Radios de borde escalables:** escala controlada por `--radius-base` (`0px`, `6px`, `8px`, `12px`), derivando radios concéntricos internos (`--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill`).

### 2.2 Tipografía y Números Tabulares
- **Cuerpo UI denso:** `13px` base con soporte intercambiable para familias legibles en interfaces B2B (`Inter`, `Montserrat`, `Plus Jakarta Sans`, `DM Sans`, `Space Grotesk`, `Outfit`, `IBM Plex Sans`).
- **Monoespaciada:** `JetBrains Mono` / `ui-monospace` para IDs, códigos hex, tokens CSS, API keys y atajos `<kbd>`.
- **Alineación numérica obligatoria (`tabular-nums`):** toda cifra monetaria, KPI, porcentaje, fecha tabular o contador debe usar:
  ```css
  .tnum {
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
  }
  ```
  Alinea importes a la derecha (`text-align: right`) para evitar saltos horizontales al actualizar datos.

### 2.3 Densidad Global con Una Sola Variable
No dupliques componentes para crear un «modo compacto». Controla todo mediante una única variable CSS:

```css
:root {
  --density-scale: 1;
  --control-h: calc(32px * var(--density-scale));
  --card-pad: calc(14px * var(--density-scale));
}

[data-density="compact"] {
  --density-scale: 0.78;
}
```

### 2.4 Jerarquía de Superficies y Efecto 3D Suave en Inputs
- **Tarjetas estáticas del lienzo:** `1px solid var(--border-subtle)` **sin sombra paralela**. Reserva sombras elevadas únicamente para capas flotantes (popovers, menús, toasts, modales, drawers).
- **Controles de entrada sin artefactos nativos:** elimina siempre los bordes `2px inset` del navegador en `<input>`, `<select>` y `<textarea>` dentro del contenedor `.crm-input-wrap` y aplica `background-clip: padding-box` + relieve 3D sutil por tokens para que el sombreado nunca se monte sobre el `border-radius`:

```css
@layer reset {
  input,
  textarea,
  select {
    appearance: none;
    border: 0;
    box-shadow: none;
    background: transparent;
    font: inherit;
    color: inherit;
  }
}

.crm-input-wrap {
  border-radius: var(--radius-md);
  border: 1px solid var(--field-border);
  background-color: var(--field-bg);
  background-clip: padding-box;
  box-shadow: var(--field-3d-rest);
  overflow: hidden;
  transition:
    border-color 140ms var(--ease-out-ui),
    box-shadow 140ms var(--ease-out-ui),
    background-color 140ms ease;
}

.crm-input-wrap:hover:not(:focus-within, [data-invalid="true"], [data-valid="true"], [data-warn="true"]) {
  border-color: var(--field-border-hover);
  box-shadow: var(--field-3d-hover);
}
```

---

## 3. Arquitectura CSS `@layer` y Tokens Semánticos (OKLCH + WCAG 2.2 AA + APCA)

### 3.1 Orden Jerárquico de Capas (`@layer`)
Declara las capas al inicio del documento para eliminar guerras de especificidad y el uso de `!important`:

```css
@layer reset, tokens, base, layouts, components, utilities;
```

El motor evalúa la prioridad de capa antes que la especificidad del selector: una utilidad en `@layer utilities` siempre gana limpiamente sobre una regla compleja de `@layer components`.

### 3.2 Sistema de Tokens en 3 Niveles + OKLCH
1. **Primitivos:** escalas de color/espacio sin significado contextual.
2. **Semánticos (obligatorios en componentes):** `--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--border-subtle`, `--border-control`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent-primary`, `--cta-solid-bg`, `--cta-solid-fg` y pares semánticos `--status-ok/warn/err/info-fg/bg`.
3. **De componente (solo si diverge):** p. ej. `--field-3d-rest`, `--gs-accent`.

**Reglas cromáticas:**
- Usa el espacio perceptual **OKLCH** (o equivalentes calibrados en Hex para editores nativos `<input type="color">`). Evita HSL porque engaña en luminosidad percibida.
- Tiñe ligeramente los neutros con el matiz de marca (`chroma` muy bajo: `0.003–0.014`).
- **En modo oscuro, evita `#000000` con `#FFFFFF`** para prevenir halación lumínica; usa grafito profundo (`#08090A` / `#0B0D12` / `#111316`) con texto blanco suave (`#EEF0F3` / `#F1F5F9`).

### 3.3 Doble Auditoría de Contraste (WCAG 2.2 AA + APCA `Lc`)

| Evaluación | Umbral Objetivo | Dónde Aplica |
| :--- | :--- | :--- |
| **WCAG 2.2 Texto Normal** | **`≥ 4.5:1`** | Celdas, etiquetas, errores, ayudas, opciones y badges de estado. |
| **WCAG 2.2 Texto Grande** | **`≥ 3.0:1`** | Titulares `≥18pt` (`24px`) o `≥14pt` negrita (`18.6px`). |
| **WCAG 2.2 Criterio 1.4.11 (No-texto)** | **`≥ 3.0:1`** | Bordes de `<input>`, `<select>`, checkboxes, switches, botones `outline` e indicadores `:focus-visible`. |
| **Divisores Decorativos** | **`~1.3:1`** | Líneas horizontales de tabla y bordes de tarjetas estáticas (`--border-subtle`). |
| **APCA Datos Primarios / KPIs** | **`\|Lc\| ≥ 90`** | Cifras principales, titulares y contenido editable. |
| **APCA Etiquetas / Microcopy** | **`\|Lc\| 75–90`** | Labels de formularios, encabezados de columna. |
| **APCA Metadatos Secundarios** | **`\|Lc\| ≥ 60`** | Fechas, hints, atajos `<kbd>`. |
| **APCA Divisores Sutiles** | **`\|Lc\| ~15`** | Separadores estructurales no interactivos. |

### 3.4 Matriz de Tokens Semánticos de Referencia (Claro / Oscuro)

| Token Semántico | Modo Claro (OKLCH / Hex) | Contraste Claro | Modo Oscuro (OKLCH / Hex) | Contraste Oscuro | Uso en CRM |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg-canvas` | `oklch(0.980 0.003 260)` · `#F7F8FA` | Base marco | `oklch(0.145 0.006 260)` · `#090A0D` | Base marco | Lienzo global, fondo de shell y cabeceras. |
| `--bg-surface` | `oklch(1.000 0.000 0)` · `#FFFFFF` | Base `1:1` | `oklch(0.185 0.008 260)` · `#111316` | Base `1:1` | Tarjetas, tablas, inputs y drawers. |
| `--bg-elevated` | `oklch(0.960 0.005 260)` · `#F0F2F5` | Hover neutro | `oklch(0.225 0.010 260)` · `#191C21` | Capa elevada | Hover neutro, popovers, sub-paneles y `<kbd>`. |
| `--border-subtle` | `oklch(0.910 0.006 260)` · `#DFE1E5` | `1.31:1` / Lc `15.3` | `oklch(0.275 0.010 260)` · `#25282D` | `1.26:1` / divisor | Divisores de filas y contornos estáticos. |
| `--border-control` | `oklch(0.655 0.012 260)` · `#8C9198` | `3.17:1` / Lc `58.9` | `oklch(0.505 0.014 260)` · `#60656D` | `3.17:1` / Lc `-21.8` | Bordes de controles (`≥3:1` WCAG 1.4.11). |
| `--text-primary` | `oklch(0.185 0.010 260)` · `#101317` | `18.62:1` / Lc `105.2` | `oklch(0.955 0.004 260)` · `#EEF0F3` | `16.30:1` / Lc `-97.3` | Valores, titulares y cifras KPI. |
| `--text-secondary` | `oklch(0.420 0.012 260)` · `#494D54` | `8.49:1` / Lc `89.3` | `oklch(0.835 0.008 260)` · `#C6C9CE` | `11.21:1` / Lc `-73.1` | Labels y cabeceras de tabla. |
| `--text-muted` | `oklch(0.530 0.012 260)` · `#686C73` | `5.27:1` / Lc `76.2` | `oklch(0.755 0.010 260)` · `#ACB0B6` | `8.54:1` / Lc `-58.7` | Hints, marcas de tiempo y `<kbd>`. |
| `--cta-solid-bg` | `oklch(0.205 0.008 260)` · `#15171B` | Alto contraste | `oklch(0.940 0.005 260)` · `#E9EBEF` | Alto contraste | Único botón primario sólido por bloque. |
| `--accent-primary` | `oklch(0.510 0.190 262)` · `#215CD0` | `5.99:1` / Lc `79.3` | `oklch(0.680 0.165 262)` · `#5E95FD` | `6.37:1` / Lc `-45.8` | Foco, selección activa y enlaces. |
| `--status-ok` | `#005220` / `#E0F7E5` | `8.35:1` / Lc `83.0` | `#89E2A2` / `#0E2615` | `10.30:1` / Lc `-75.2` | Éxito, trato ganado, sincronización. |
| `--status-warn` | `#733900` / `#FFEFD1` | `8.00:1` / Lc `81.8` | `#FBC369` / `#2F1E02` | `10.03:1` / Lc `-73.6` | Riesgo, cuota alta, vencimiento próximo. |
| `--status-err` | `#8F151E` / `#FFE8E6` | `7.82:1` / Lc `78.7` | `#FFA29F` / `#361413` | `8.62:1` / Lc `-63.8` | Error de validación, acción destructiva. |
| `--status-info` | `#154694` / `#E3F1FF` | `7.83:1` / Lc `80.7` | `#98CBFF` / `#132139` | `9.45:1` / Lc `-70.0` | Información neutral o filtros activos. |

### 3.5 Los 4 Perfiles Base Incluidos en `CRM UI Lab`

| Perfil | Canvas | Superficie | Acento | CTA Sólido | Fuente | Radio |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Twenty Light** | `#F7F8FA` | `#FFFFFF` | `#215CD0` | `#15171B` | `Inter` | `8px` |
| **Linear Dark** | `#08090A` | `#0F1011` | `#5E6AD2` | `#5E6AD2` | `Inter` | `8px` |
| **Espresso Mono** | `#F6F6F5` | `#FFFFFF` | `#171717` | `#171717` | `Inter` | `6px` |
| **Graphite & Electric Lime** | `#0B0D12` | `#171D26` | `#C7F000` | `#C7F000` | `Montserrat` | `8px` |

### 3.6 Contención Cromática en Tablas y Gráficos
- **Evita el efecto «árbol de Navidad»:** en columnas de etapa o estado, usa texto neutro con un **punto circular (`dot`)** de color. Reserva píldoras tintadas (`--status-err`, `--status-ok`) solo para alertas o hitos reales.
- **No dependas solo del color:** acompaña siempre con texto o signo explícito (`+14.2% ↑`, `−1.8% ↓`).
- **Paleta analítica apta para daltonismo (Okabe-Ito):** Azul Cobalto `#2563EB`, Teal `#0D9488`, Ámbar `#D97706`, Violeta `#7C3AED`, Rosa `#DB2777`.

### 3.7 Bloque CSS `:root` Copiable (Base Clara / Oscura)

```css
@layer tokens {
  :root {
    --bg-canvas: oklch(0.980 0.003 260);
    --bg-surface: oklch(1.000 0.000 0);
    --bg-elevated: oklch(0.960 0.005 260);
    --border-subtle: oklch(0.910 0.006 260);
    --border-control: oklch(0.655 0.012 260);
    --text-primary: oklch(0.185 0.010 260);
    --text-secondary: oklch(0.420 0.012 260);
    --text-muted: oklch(0.530 0.012 260);
    --cta-solid-bg: oklch(0.205 0.008 260);
    --cta-solid-fg: oklch(1.000 0.000 0);
    --accent-primary: oklch(0.510 0.190 262);
    --accent-selection: oklch(0.510 0.190 262 / 0.12);
    --density-scale: 1;
    --radius-base: 8px;
  }

  [data-theme="dark"] {
    --bg-canvas: oklch(0.145 0.006 260);
    --bg-surface: oklch(0.185 0.008 260);
    --bg-elevated: oklch(0.225 0.010 260);
    --border-subtle: oklch(0.275 0.010 260);
    --border-control: oklch(0.505 0.014 260);
    --text-primary: oklch(0.955 0.004 260);
    --text-secondary: oklch(0.835 0.008 260);
    --text-muted: oklch(0.755 0.010 260);
    --cta-solid-bg: oklch(0.940 0.005 260);
    --cta-solid-fg: oklch(0.185 0.010 260);
    --accent-primary: oklch(0.680 0.165 262);
    --accent-selection: oklch(0.680 0.165 262 / 0.16);
  }
}
```

---

## 4. Ingeniería de Movimiento Productivo (7 Leyes de Oro + 8 Recetas A–H)

En un CRM operativo, el movimiento debe ser **productivo y casi invisible** (`70–280 ms`). El movimiento expresivo (`400–700 ms`) se reserva únicamente para transiciones de página excepcionales o fondos ambientales controlados por el usuario.

### 4.1 Las 7 Leyes de Oro Estrictas

1. **`0 ms` en navegación y atajos de teclado:** acciones repetidas cientos de veces (`Ctrl+K` / `⌘K`, flechas ↑/↓, `Tab`, `Esc`) se ejecutan sin animación. Rastrea la modalidad en `<html data-input-mode="keyboard|pointer">`.
2. **Solo propiedades GPU-Friendly (60/120 FPS):** anima únicamente `transform`, `opacity`, `clip-path` y `grid-template-rows` (`0fr → 1fr`). **Prohibido** animar `width`, `height`, `top`, `left`, `margin` o `padding`, y **prohibido** usar `transition: all` (enumera siempre propiedades explícitas).
3. **Curvas `cubic-bezier` industriales (sin `linear` ni `ease-in` espacial):**
   - `--ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1);` (aperturas y cierres rápidos).
   - `--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);` (modales, drawers, tabs).
   - `--ease-in-out-ui: cubic-bezier(0.77, 0, 0.175, 1);` (desplazamientos dentro de pantalla).
   - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);` (paneles laterales).
   - `--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);` (micro-rebotes en iconos/checks, usar con moderación).
4. **Asimetría temporal:** las salidas son un **20–30% más rápidas** que las entradas (p. ej. popover entra en `180 ms`, sale en `140 ms`).
5. **Escala óptica `0.95–0.97` anclada al disparador:** nunca uses `scale(0)`. Usa `transform-origin` hacia el botón invocador y `:active { transform: scale(0.97); }`.
6. **Interrumpibilidad nativa:** prefiere `transition` CSS sobre atributos `data-open` / `aria-expanded` y `@starting-style` + `transition-behavior: allow-discrete` en lugar de `@keyframes` o `setTimeout` rígidos que bloquean cancelaciones a mitad de recorrido.
7. **Protección táctil y accesibilidad:** envuelve `:hover` en `@media (hover: hover) and (pointer: fine)` y respeta `@media (prefers-reduced-motion: reduce)` degradando movimientos espaciales a fundidos cortos o sin animación (excluyendo explícitamente capas `.bg-anim-controlled` solo cuando el usuario decide reproducir un fondo ambiental).

### 4.2 Tokens Base de Movimiento

```css
@layer tokens {
  :root {
    --ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1);
    --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in-out-ui: cubic-bezier(0.77, 0, 0.175, 1);
    --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
    --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

    --dur-press: 120ms;
    --dur-fast: 160ms;
    --dur-popover-in: 180ms;
    --dur-popover-out: 140ms;
    --dur-drawer: 280ms;
    --dur-slow: 420ms;
  }

  @media (prefers-reduced-motion: reduce) {
    *:not(.bg-anim-controlled),
    *:not(.bg-anim-controlled)::before,
    *:not(.bg-anim-controlled)::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 120ms !important;
      scroll-behavior: auto !important;
    }
  }
}
```

### 4.3 Catálogo de 8 Recetas Copiables (A–H)

#### Receta A — Tactile Press (Botones y Controles)
**Cuándo usar:** todos los botones primarios, secundarios y *ghost*.
```css
.crm-btn {
  transition:
    background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease,
    opacity var(--dur-fast) ease,
    transform var(--dur-press) var(--ease-out-ui);
}
@media (hover: hover) and (pointer: fine) {
  .crm-btn:hover:not(:disabled, [aria-disabled="true"]) { opacity: 0.9; }
}
.crm-btn:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
  box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 4px var(--accent-primary); /* W3C C40 */
}
.crm-btn:active:not(:disabled, [aria-disabled="true"]) {
  transform: scale(0.97);
}
```

#### Receta B — Elevated Card (Sombra por Opacidad en `::after`)
**Cuándo usar:** tarjetas clicables de KPI, Kanban o catálogo. Evita animar `box-shadow` directamente.
```css
.card-interactive {
  position: relative;
  transition:
    transform var(--dur-popover-in) var(--ease-out-expo),
    border-color var(--dur-fast) ease;
}
.card-interactive::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 12px 32px -10px rgba(0, 0, 0, 0.16);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-popover-in) var(--ease-out-expo);
}
@media (hover: hover) and (pointer: fine) {
  .card-interactive:hover { transform: translateY(-2px); border-color: var(--border-control); }
  .card-interactive:hover::after { opacity: 1; }
}
```

#### Receta C — Sliding Pill / Tab Indicator
**Cuándo usar:** pestañas horizontales y *segmented controls* (`Tabla / Kanban / Resumen`).
```css
.tabs-track { position: relative; display: inline-flex; padding: 3px; border-radius: var(--radius-md); background: var(--bg-elevated); }
.tab-indicator {
  position: absolute; top: 3px; bottom: 3px; left: 0;
  border-radius: calc(var(--radius-md) - 2px);
  background: var(--bg-surface);
  transition: transform var(--dur-drawer) var(--ease-out-expo), width var(--dur-drawer) var(--ease-out-expo);
  z-index: 0;
}
.tab-btn { position: relative; z-index: 1; }
```
```js
function moveSlidingIndicator(indicator, targetBtn, instant = false) {
  if (instant) indicator.style.transition = 'none';
  indicator.style.width = `${targetBtn.offsetWidth}px`;
  indicator.style.transform = `translateX(${targetBtn.offsetLeft}px)`;
  if (instant) requestAnimationFrame(() => { indicator.style.transition = ''; });
}
```

#### Receta D — Staggered Scroll Reveal (`IntersectionObserver`)
**Cuándo usar:** secciones largas que entran al viewport (desplazamiento corto `≤ 16px`, una sola vez).
```css
[data-reveal] {
  opacity: 0;
  transform: translateY(16px);
  transition:
    opacity var(--dur-slow) var(--ease-out-expo),
    transform var(--dur-slow) var(--ease-out-expo);
  transition-delay: calc(var(--stagger-index, 0) * 60ms);
}
[data-reveal].is-visible { opacity: 1; transform: translateY(0); }
```
```js
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal]').forEach((el, i) => {
  el.style.setProperty('--stagger-index', String(i % 6));
  io.observe(el);
});
```

#### Receta E — Zero-JS-Height Grid Accordion
**Cuándo usar:** paneles colapsables, FAQs y metadatos secundarios del cliente (evita medir `scrollHeight` en JS).
```css
.accordion-wrapper {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows var(--dur-drawer) var(--ease-out-expo),
    opacity var(--dur-fast) ease;
}
.accordion-item[data-open="true"] .accordion-wrapper {
  grid-template-rows: 1fr;
  opacity: 1;
}
.accordion-inner { overflow: hidden; }
```

#### Receta F — Optical Popover & Modal (`@starting-style` + `allow-discrete`)
**Cuándo usar:** menús contextuales, dropdowns, modales y `[popover]`.
```css
.crm-popover {
  transform-origin: var(--transform-origin, top left);
  opacity: 0;
  transform: scale(0.96) translateY(-4px);
  transition:
    opacity var(--dur-popover-out) var(--ease-out-ui),
    transform var(--dur-popover-out) var(--ease-out-ui),
    display var(--dur-popover-out) allow-discrete,
    overlay var(--dur-popover-out) allow-discrete;
}
.crm-popover:popover-open,
.crm-popover[data-open="true"] {
  opacity: 1;
  transform: scale(1) translateY(0);
  transition-duration: var(--dur-popover-in);
}
@starting-style {
  .crm-popover:popover-open,
  .crm-popover[data-open="true"] {
    opacity: 0;
    transform: scale(0.96) translateY(-4px);
  }
}
```

#### Receta G — Native View Transitions API
**Cuándo usar:** cambios de vista (`Tabla ↔ Kanban`) o filtrado de tarjetas en DOM.
```js
function updateWithViewTransition(fn) {
  if (!document.startViewTransition) { fn(); return; }
  document.startViewTransition(fn);
}
```

#### Receta H — Zero-Width-Shift Stateful / Async Button
**Cuándo usar:** botones de envío, guardado o sincronización que muestran spinner y confirmación sin cambiar de ancho ni perder foco.
```css
.crm-btn-async {
  display: inline-grid;
  align-items: center;
  justify-items: center;
}
.crm-btn-async__label,
.crm-btn-async__spinner { grid-area: 1 / 1; }
.crm-btn-async__spinner { visibility: hidden; }
.crm-btn-async[aria-busy="true"] .crm-btn-async__label { visibility: hidden; }
.crm-btn-async[aria-busy="true"] .crm-btn-async__spinner { visibility: visible; }
```
> **Invariante:** durante la carga usa `aria-busy="true"` + `aria-disabled="true"`. **Nunca** agregues el atributo HTML `disabled`, porque expulsa el foco de teclado del botón.

---

## 5. Superficies de Edición CRM y Validación «Reward Early, Punish Late»

### 5.1 Matriz de Decisión de Superficies de Edición

| Superficie | Cuándo Usarla | Reglas de Interacción y Foco |
| :--- | :--- | :--- |
| **Edición en Celda (*Inline*)** | Ajustes rápidos en tabla (etapa, importe, fecha). | Diferencia campos editables de calculados. `Enter` o `blur` guarda; `Esc` cancela y revierte. |
| **Slide-Over Drawer (`400px`)** | Editar la ficha completa sin perder filtros ni posición en la tabla. | Sale desde la derecha (`280 ms`, `--ease-drawer`). **Máximo 1 nivel (nunca apilar).** Fondo visible, `role="dialog"`, *focus trap* y aviso de cambios sin guardar. |
| **Modal Centrado** | Tareas breves e interrupciones deliberadas (confirmación destructiva, mensaje rápido). | Sin scroll largo ni modales anidados. Botón primario con verbo exacto (`"Eliminar trato"`, nunca `"OK"`). |
| **Ficha de Página Completa** | Registros complejos con historial multicanal y URL propia. | Zona central con línea de tiempo por pestañas + riel derecho persistente con propiedades clave. |

### 5.2 Disposición y Validación de Formularios
- **Una sola columna vertical** en formularios de modal/drawer (agrupa en línea únicamente pares inseparables como *Nombre + Apellido* o *Ciudad + Código Postal*).
- **Máquina de estados «Reward Early, Punish Late»:**
  1. `onFocus` / escritura inicial: **no muestres errores prematuros.**
  2. `onBlur` (*Punish Late*): si el campo fue modificado (no vacío) y es inválido, muestra error específico y `aria-invalid="true"`. Los obligatorios vacíos se validan al enviar.
  3. `onChange` con error activo (*Reward Early*): valida en vivo y **limpia el error inmediatamente** en cuanto el valor es correcto.
  4. Excepciones de negocio: permite confirmar datos válidos atípicos cuando aplique.

---

## 6. Especificación Funcional Completa de los 33 Controles (Grupos A–F)

Cada control de `CRM UI Lab` está diseñado como módulo independiente en Vanilla ES6 (`controls-inputs.js`, `controls-pickers.js`, `controls-actions-data.js`, `controls-overlays.js`).

### Grupo A — Entradas de Texto y Controles Numéricos (`01`–`07`)

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Input con Validación Tardía** | `<input>`, `aria-describedby` hacia `<span role="alert">`, botón `×` limpiar. | `blur` valida si tiene valor; `input` limpia error al corregir. | Nunca marcar en rojo un campo vacío al tabular por él ni al primer carácter. |
| **02** | **Input Tipado (Moneda / Teléfono)** | Prefijo `<select>` integrado + `<input class="tnum text-right" inputmode="numeric">`. | Navegación estándar entre selector y monto. | Cifras siempre en `tabular-nums`; sin saltos de ancho al formatear miles/decimales. |
| **03** | **Credenciales / API Token** | `<input type="password">` con alternar visibilidad (`aria-pressed`), copiar y barras de entropía. | Botones enfocables con `aria-label` claro. | 4 segmentos dinámicos (`err`/`warn`/`info`/`ok`); confirmar copiado sin perder foco. |
| **04** | **Buscador Global (`Ctrl+K` / `⌘K`)** | `<input type="search">`, `×` custom, insignia `<kbd>`, contador vivo (`aria-live="polite"`), estado vacío. | `Ctrl+K`/`⌘K` enfoca en **`0 ms`**; `Esc` limpia y desenfoca. | **CRÍTICO:** nunca ocultes la tarjeta anfitriona (`#obj-04`) al filtrar; cambia categoría a `ALL` si estaba en `B`–`F`; oculta `::-webkit-search-cancel-button`; normaliza tildes (`NFD`); protege `typeof e.key === 'string'`. |
| **05** | **Stepper Numérico** | Sustituye flechas nativas de `number`; botones `−` / `+` y `inputmode="numeric"`. | `ArrowUp`/`ArrowDown` ajustan valor; *press-and-hold* acelerado. | Deshabilitar visualmente en `min`/`max`; validar edición manual al perder foco. |
| **06** | **Range Slider (Simple / Doble)** | Pista + fill por CSS/JS + tiradores `role="slider"`, `aria-valuemin/max/now`. | `Arrow*`, `PageUp`/`Down`, `Home`/`End`. | Arrastrable por puntero y touch; los tiradores dobles nunca deben cruzarse. |
| **07** | **Textarea Auto-ajustable** | `<textarea>` que crece con contenido + contador `tnum` de caracteres. | Estándar. | Sin barras de scroll bruscas; alerta semántica (`warn`/`err`) cerca del límite. |

### Grupo B — Selección Binaria y Pastillas (`08`–`13`)

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **08** | **Switch Toggle** | `<button role="switch" aria-checked="true/false">`, indicador deslizante (`140 ms`). | `Enter` / `Space` alternan. | Soportar estado bloqueado (`disabled`) y variante con descripción secundaria. |
| **09** | **Checkbox Tri-Estado** | Checkbox custom con SVG de trazo animado + estado indeterminado (`aria-checked="mixed"`). | `Space` alterna ciclo. | Indispensable para selección parcial de filas en tablas CRM. |
| **10** | **Radio Pills & Segmented Control** | `role="radiogroup"` + `role="radio"`, *roving tabindex* (`0` / `-1`). | `Arrow*`, `Home`/`End`. | *Segmented control* usa indicador deslizante por `transform` (Receta C). |
| **11** | **Radio Group Clásico** | Lista vertical con anillo interior animado y texto auxiliar. | `ArrowUp`/`ArrowDown`. | Respetar `>= 24px` de área clicable y etiqueta asociada completa. |
| **12** | **Multi-Select Filter Pills** | Botones toggle independientes con `aria-pressed`, check y contador activo. | `Enter` / `Space`. | No confundir visualmente con radio pills excluyentes. |
| **13** | **Chips / Etiquetas Dinámicas** | Pastillas con punto de estado (`status-dot`) y botón de eliminación individual. | `Delete` / `Backspace` o clic en `×`. | Añadir/quitar con actualización accesible del listado. |

### Grupo C — Listas, Selectores con Búsqueda, Fechas y Archivos (`14`–`19`)

> **Bifurcación Técnica Obligatoria:**  
> - **Listas cortas sin buscador:** usa mejora progresiva con `<select>` nativo y `@supports (appearance: base-select)` + `@media (pointer: fine)` (sin mezclar `::picker(select)` fuera de `@supports`). Firefox y móviles degradan al selector nativo del sistema.  
> - **Búsqueda en tiempo real, creación de registros o multi-etiqueta:** implementa **WAI-ARIA 1.2 Combobox / Listbox** con foco virtual `aria-activedescendant`.

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **14** | **Dropdown Select Custom** | Trigger + popover anclado (`scale(0.96)`), chevron rotatorio y checkmark. | `Enter`/`Space` abre, `Arrow*`, `Home`/`End`, `Esc` cierra. | Cierre automático al hacer clic fuera; sin recortarse por `overflow: hidden`. |
| **15** | **Listbox (Fijo / Desplegable)** | `role="listbox"`, grupos, `role="option"`, `aria-selected`. | `Arrow*`, `Home`/`End`, **`Space` alterna en multi-select** (sin exigir `Ctrl`/`Shift`). | Mantener foco claro y checkmarks alineados a la derecha. |
| **16** | **Combobox Filtrable** | **`role="combobox"` en el `<input>`** (no en `<div>`), `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`. | Cursor permanece en el `<input>` mientras flechas mueven opción activa; `Enter` elige; `Esc` cierra. | Resaltado en negrita de coincidencias, opción `"Crear nuevo registro"` si no hay matches y variante multi-etiqueta. |
| **17** | **Date & Time Picker** | Cuadrícula mensual + selector de hora + atajos CRM (`Hoy`, `Mañana`, `En 7 días`, `Cierre de mes`). | `Esc` cierra; navegación mensual por botones etiquetados. | Números en `tabular-nums`; resaltar hoy y fecha seleccionada claramente. |
| **18** | **Swatch & Hex Color Picker** | Muestras curadas + `<input>` hex validado + vista previa de contraste en vivo. | `Enter`/clic aplica; `blur` revierte hex inválido. | Validar contra superficie activa (`--bg-surface`). |
| **19** | **Drag & Drop File Zone** | Zona drag/drop con validación de extensión y peso + lista con barras de progreso (`scaleX`). | Clic accesible o botón para abrir selector de archivos. | Usar `transform: scaleX()` (GPU) en la barra de subida, nunca `width`. |

### Grupo D — Botones, Acciones e Indicadores de Progreso (`20`–`23`)

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **20** | **Jerarquía de Botones + Smart Tooltips + Split Button** | `primary`, `outline`, `ghost`, `danger`, `icon`, `split`. | `Esc` cierra menú del *split*; foco doble W3C C40. | Grupo de tooltips: **`500 ms` de retardo inicial**, **`0 ms`** al saltar a iconos vecinos. |
| **21** | **Botón Asíncrono sin Salto de Ancho** | `inline-grid` con etiqueta y spinner en `grid-area: 1 / 1` + `<p role="status">`. | Conserva foco usando `aria-busy="true"` + `aria-disabled="true"`. | **Prohibido** `disabled` durante carga; confirmar brevemente al terminar. |
| **22** | **Progress Bar (3 Formatos)** | Lineal con `%` en `tnum`, indeterminada (`transform`) y segmentada por etapas de pipeline. | `role="progressbar"`, `aria-valuenow`. | Animar solo `transform: scaleX/translateX`. |
| **23** | **Quota Meter & Skeletons** | Barra de capacidad (`ok → warn → err` por umbrales) + bloques skeleton pulsantes. | `role="meter"`. | Skeletons con geometría idéntica al contenido final para cero CLS (*layout shift*). |

### Grupo E — Tarjetas KPI, Datos y Contenedores (`24`–`30`)

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **24** | **KPI con Sparkline Interactivo** | Cifra `tnum` + delta (`+14.2% ↑`) + SVG dinámico de 30 días + tooltip lector al hover. | Lectura directa sin ejes pesados. | No pintar solo rojo/verde sin signo direccional. |
| **25** | **KPI con Micro-Barras Comparativas** | Columnas SVG/DOM dinámicas resaltando periodo activo y valor exacto en hover. | Etiquetado claro de periodo. | Alto *data-ink ratio*. |
| **26** | **KPI con Bullet Chart / Anillo** | Progreso frente a objetivo mensual con marcador *target* explícito. | Valores `tnum`. | Preferir *bullet chart* sobre gráficos de tarta con >3 categorías. |
| **27** | **Tarjeta Operativa Kanban** | Triaje rápido: semáforo puntual, monto alineado, avatar de iniciales, próxima acción, menú `⋮`. | Clic abre drawer; menú `⋮` accesible. | Limitar a datos clave sin sobrecargar la tarjeta. |
| **28** | **Tabla CRM con Inline Editing** | `<table>` semántica, selección múltiple, barra flotante de acciones masivas, ordenación. | `Enter` edita/confirma en celda; `Esc` cancela. | **Tri-estado** en checkbox maestro; montos en `tnum` alineados a la derecha; estados con *dot* neutro. |
| **29** | **Acordeón sin Saltos** | Reemplazo de `<details>` usando CSS Grid (`0fr → 1fr`). | `Enter`/`Space` con `aria-expanded`. | Padding en nodo interno para evitar saltos al cerrar (Receta E). |
| **30** | **Tabs con Indicador Deslizante** | `role="tablist"`, `role="tab"`, `role="tabpanel"` + línea/píldora por `transform`. | `ArrowLeft`/`ArrowRight`, `Home`/`End`. | Actualizar `aria-selected` y `hidden` en paneles de forma sincronizada. |

### Grupo F — Capas Flotantes, Mensajería y Notificaciones (`31`–`33`)

| # | Control | Contrato HTML / WAI-ARIA | Teclado y Foco | Invariantes / Qué Auditar |
| :--- | :--- | :--- | :--- | :--- |
| **31** | **Modal de Mensajes** | `role="dialog" aria-modal="true"`, desenfoque sutil, entrada `180 ms` (`scale(0.96) → 1`). | *Focus trap* + restauración de foco al disparador. | Combobox de destinatarios, selector de canal, contador, adjunto, **guardia de borrador sin guardar** antes de cerrar por `Esc`/backdrop. |
| **32** | **Slide-Over Drawer (`400px`)** | Panel derecho (`280 ms`, `--ease-drawer`), `role="dialog"`. | *Focus trap* + `Esc` con protección de cambios sucios. | **Máximo 1 nivel**, nunca apilar drawer sobre drawer; dashboard visible detrás. |
| **33** | **Toasts Apilados & Menú Contextual** | `aria-live="polite"`, pausa en hover, botón `"Deshacer"`, menú `role="menu"` anclado a `⋮`. | `ArrowUp`/`ArrowDown`, `Esc` en menú contextual. | No bloqueantes; salidas ligeramente más rápidas que entradas. |

---

## 7. Navegación Flotante (`Glass Sidebar`), Modo Cristal y 5 Capas de Lienzo

### 7.1 Floating Glass Sidebar
- **Estética flotante y adaptativa:** se apoya directamente en los tokens del tema activo (`--bg-surface`, `--text-primary`, `--accent-primary`), sin hardcodear branding externo.
- **Atajo global:** `Ctrl+B` / `⌘B` alterna entre riel colapsado y panel expandido (con tooltips flotantes en modo colapsado).
- **Vista Drill-Down de Mensajes:** sincronizada con el Modal `#31`.
- **Interruptor «Modo cristal»:** aplica `html[data-glass-cards="true"]` con `backdrop-filter: blur()` translúcido sobre todas las `.lab-card` para dejar respirar el fondo ambiental sin comprometer el contraste del texto.

### 7.2 Motor de Backgrounds (`BackgroundManager`) — 5 Capas Conmutables
Todas las capas residen en `#ambientBgStage` (`position: fixed; inset: 0; pointer-events: none; z-index: 0;`) y son **mutuamente excluyentes y desactivables**:

1. **`01 · Mesh Gradient`:** 4 blobs CSS suaves (`#2BFF4F`, `#00B3FF`, `#7A5CFF`, `#FF5AA0` por defecto, 100% editables en vivo) en deriva lenta, puro CSS sin vídeo.
2. **`02 · Aurora`:** 3 cintas difuminadas con controles de **Reproducir / Pausar**, **Velocidad**, **Opacidad / Intensidad** y **Modo de onda**. Respeta `prefers-reduced-motion` permitiendo control manual explícito.
3. **`03 · Imagen Personalizada`:** carga por clic o *drag & drop*, con controles de **opacidad**, **desenfoque (`blur`)** y **ajuste (`cover`, `contain`, `repeat`)**. Usa backend FastAPI cuando está disponible y degrada automáticamente a `FileReader`/`ObjectURL` en demos estáticas (como GitHub Pages).
4. **`04 · Dithering (Bayer 4×4)`:** trama de píxeles ordenados renderizada en `<canvas>` 2D usando dos colores (sincronizados con marca o personalizados) y escala de píxel configurable (`2px`, `3px`, `4px`).
5. **`05 · Rejilla de Puntos Reactiva`:** `<canvas>` interactivo donde los puntos crecen e iluminan cerca del cursor o toque móvil y regresan con *easing* suave (**0% CPU en reposo**, se detiene el `requestAnimationFrame` al converger).

---

## 8. Guía de Adopción Rápida («Skin Your CRM in 3 Steps»)

1. **Diseña y exporta tu piel en `ThemeStudio`:**
   - Selecciona uno de los 4 perfiles base o crea uno nuevo, ajusta colores verificando **WCAG 2.2 AA + APCA `Lc`**, elige tipografía, densidad y radio, y pulsa **Exportar `:root`**.
2. **Integra las capas CSS en tu proyecto:**
   - Declara `@layer reset, tokens, base, layouts, components, utilities;` y pega tu bloque `:root` junto con las reglas base de [layers.css](static/css/layers.css).
3. **Copia solo los controles que necesites:**
   - Cada tarjeta del laboratorio tiene botón **`</>`** para copiar el HTML listo.
   - Copia las clases ES6 correspondientes (`Stepper`, `Combobox`, `Listbox`, `InlineDataTable`, `MessageModal`, `SlideOverDrawer`, `ToastManager`, etc.) o replica su contrato DOM/ARIA en React, Vue, Svelte o templates de servidor.

---

## 9. Protocolo de Auditoría e Implementación para Agentes de IA

Cuando un desarrollador solicite auditar, tematizar o mejorar un CRM siguiendo esta guía, ejecuta **estrictamente estas 4 fases**:

### Fase 1 — Escaneo Estático (Solo Lectura)
- Identifica HTML/templates, hojas CSS, tokens existentes, librerías de componentes, formularios, tablas, modales y manejadores JS de eventos/teclado.
- Detecta **anti-patrones críticos** usando la Checklist de 25 Reglas (abajo).

### Fase 2 — Tabla de Brechas y Plan Aprobado
- Presenta una tabla concisa **antes de editar masivamente**:
  `Archivo / Componente` → `Brecha detectada` → `Regla / Control / Receta aplicable` → `Impacto en UX/A11y`
- No apliques todas las animaciones a todo simultáneamente; prioriza claridad y productividad.

### Fase 3 — Implementación Modular Sin Romper Negocio
- Centraliza tokens en `@layer tokens` (`:root` + `[data-theme="dark"]` + `--density-scale`).
- Respeta IDs, nombres de campos, endpoints API, validaciones de negocio y contratos existentes.
- Aplica guardias de hardware (`hover: hover`, `prefers-reduced-motion`) y de eventos (`typeof e.key === 'string'`).

### Fase 4 — Checklist de Auditoría (25 Reglas Binarias)

**A. Color, Contraste y Geometría**
- [ ] **R01.** Capas declaradas con `@layer reset, tokens, base, layouts, components, utilities;`.
- [ ] **R02.** Componentes consumen tokens semánticos (sin colores hex sueltos hardcodeados).
- [ ] **R03.** Texto normal cumple `≥ 4.5:1` WCAG 2.2 AA (`|Lc| ≥ 75` etiquetas / `≥ 90` datos).
- [ ] **R04.** Bordes de inputs/controles y foco cumplen `≥ 3.0:1` (WCAG 1.4.11).
- [ ] **R05.** Modo oscuro usa grafito suave (sin `#000000` + `#FFFFFF` puro).
- [ ] **R06.** Cifras, montos, porcentajes y contadores usan `tabular-nums` alineados a la derecha.
- [ ] **R07.** Un único botón primario sólido por vista o bloque lógico.
- [ ] **R08.** Densidad controlada con `--density-scale` (sin duplicar árboles de componentes).
- [ ] **R09.** Tarjetas estáticas con borde `1px` y sin sombra; sombras solo en capas flotantes.
- [ ] **R10.** Inputs reseteados (`border: 0; box-shadow: none`) dentro de contenedor con `background-clip: padding-box`.

**B. Movimiento y Rendimiento**
- [ ] **R11.** Cero `transition: all`; todas las propiedades animadas están listadas explícitamente.
- [ ] **R12.** Solo se animan `transform`, `opacity`, `clip-path` o `grid-template-rows`.
- [ ] **R13.** Cero animación (`0 ms`) en acciones iniciadas por teclado (`Ctrl+K`, flechas, `Tab`).
- [ ] **R14.** Asimetría temporal aplicada (salidas 20–30% más rápidas que aperturas).
- [ ] **R15.** Popovers/modales escalan desde `0.95–0.97` (nunca `scale(0)`), anclados al disparador.
- [ ] **R16.** `:hover` encapsulado en `@media (hover: hover) and (pointer: fine)`.
- [ ] **R17.** `@media (prefers-reduced-motion: reduce)` implementado globalmente.

**C. Formularios, ARIA, Teclado y Controles**
- [ ] **R18.** Validación sigue *Reward Early, Punish Late* (nunca error rojo al enfocar o en campo vacío en `blur`).
- [ ] **R19.** Botones `:focus-visible` aplican doble anillo W3C C40 (con `outline` para High Contrast).
- [ ] **R20.** Botones asíncronos usan `aria-busy="true"` + `aria-disabled="true"` (sin HTML `disabled`) y `inline-grid` sin salto de ancho.
- [ ] **R21.** Combobox coloca `role="combobox"` en `<input>` y usa `aria-activedescendant` (ARIA 1.2).
- [ ] **R22.** Listbox multi-select permite alternar con `Space` sin exigir `Ctrl`/`Shift`.
- [ ] **R23.** Buscador global nunca se auto-oculta al filtrar, normaliza tildes y limpia `::-webkit-search-cancel-button`.
- [ ] **R24.** Manejadores `keydown` validan `typeof e.key === 'string'` antes de llamar `.toLowerCase()` o `.startsWith()`.
- [ ] **R25.** Modales y Drawers (máx. 1 nivel) tienen *focus trap*, restauran foco y protegen borradores sin guardar ante `Esc` o clic exterior.

---

## 10. Prompt Maestro Copiable para Agentes de IA

Pega este prompt en tu agente de código (Cursor, Claude, Antigravity, Copilot, etc.) dentro de tu proyecto CRM:

```text
Actúa como un Ingeniero Frontend Senior especializado en Design Systems B2B, accesibilidad WAI-ARIA 1.2 y movimiento a 60/120 FPS.

Lee y aplica estrictamente el archivo CRM_UI_LAB_MASTER_GUIDE.md como tu manual maestro.

Tu tarea:
1. Escanea el código fuente actual del proyecto (HTML/templates, CSS y JS/TS).
2. Evalúa las 25 reglas (R01–R25) de la sección 9 y entrégame primero una tabla de brechas priorizadas (Componente -> Problema -> Regla/Receta -> Cambio propuesto) sin romper ninguna lógica de negocio ni endpoints.
3. Tras confirmar el plan, implementa de forma modular:
   - La arquitectura @layer y los tokens semánticos (:root claro/oscuro, --density-scale, tabular-nums y contraste WCAG 2.2 AA + APCA).
   - Las recetas de movimiento productivo (GPU-only, 0ms en teclado, asimetría temporal, prefers-reduced-motion y hover media query).
   - Los controles y estados de formulario/tabla/overlay necesarios respetando los contratos de la sección 6 (Reward Early/Punish Late, inline-grid async button, ARIA 1.2 Combobox, focus trap y protección de borradores).
4. Al terminar, verifica sintaxis, ausencia de transition: all, manejo seguro de e.key y ausencia de regresiones en eventos.
```


---

## 11. Extensión Espacial: Cristal Multicapa, 8 Skins, Controles `#34`–`#39` y `spatial-dashboard.html`

### 11.1 Arquitectura de Cristal Espacial Multicapa (`isolation: isolate` + `::before`)
Para evitar que contenedores anidados con `backdrop-filter` anulen el desenfoque del fondo en Chromium/Safari, el cristal se aplica sobre un pseudo-elemento `::before` con `z-index: -1` y `pointer-events: none` mientras el contenedor declara `position: relative; isolation: isolate;`:
- **Chrome flotante** (`.crm-topbar`, `.category-bar`, `.sp-topbar`, `.sp-rail-pill`, `.sp-dock`): mayor saturación y desenfoque (`blur(30px) saturate(165%)`) con borde especular superior.
- **Panel escenario** (`.sp-panel`): `blur(42px) saturate(155%)`, radio `40px` y solapamiento negativo `-34px` con el riel lateral.
- **Tarjetas y sub-superficies**: las sub-tarjetas internas usan `color-mix()` translúcido sin re-aplicar `backdrop-filter` innecesario.

### 11.2 Nuevos Perfiles Oficiales (`8` Totales en `ThemeStudio` & FastAPI)
| ID | Etiqueta | Estilo | Fondo Default | Cristal |
| :--- | :--- | :--- | :--- | :--- |
| `vertix-glass` | Vertix Spatial Glass | Cristal cálido + acento esmeralda AA | `spatial` (`sunlit`) | `true` |
| `refract-dark` | Refract Liquid Dark | Cristal ahumado oscuro + coral `#F2683F` | `spatial` (`noir`) | `true` |
| `limora-olive` | Limora Olive & Lime | Editorial plano oliva/tinta/lima | `none` | `false` |
| `folio-paper` | Folio Warm Paper | Papel marfil con grano SVG procedural | `spatial` (`atelier`) | `false` |

### 11.3 Controles ES6 Espaciales (`static/js/controls-spatial.js` + `static/css/components-spatial.css`)
- **`#34` · `AiCommandOrbBar`**: Orbe CSS de 3 lóbulos giratorios (`mix-blend-mode: screen; filter: blur(4px)`) + intérprete de comandos locales.
- **`#35` · `RadialSpotlightKpis`**: Matriz 2×2 `role="radiogroup"` con expansión GPU `clip-path: circle()` anclada al puntero y tipografía fluida `cqi`.
- **`#36` · `HatchedCashFlowChart`**: 12 meses con trama diagonal `135°` accesible para daltonismo y botones de alternancia de series (`Retenido` / `Gastado`).
- **`#37` · `SplitQuotaMeter`**: Pista tramada `115°` con doble segmento (liquidado sólido + pendiente tramado) y umbrales semánticos (`<75%`, `75–89%`, `≥90%`).
- **`#38` · `CorporateCard3D`**: Giro 3D (`perspective: 1200px`, `rotateY(180deg)`), 5 acabados y película de escarcha *Freeze*.
- **`#39` · `SpatialFloatingDock`**: Pastilla deslizante sincronizada con `ResizeObserver` y botón `+` con rotación `135°`.

### 11.4 Vista Demo Integrada (`static/spatial-dashboard.html`)
Aplicación estática 100% Vanilla ES6 (`static/js/spatial-dashboard.js` + `static/css/spatial-dashboard.css`) con 6 vistas operativas sincronizadas con los tokens de `ThemeStudio` vía `localStorage` y FastAPI.


---

## 12. Skin `CRM v2 · Lumen Volt`, Post-its Táctiles Aislados (`#40`–`#42`) y Schedule CRM (`#43`)

- **Perfil #9 (`crm-v2-volt`)**: Lienzo `#F3F3EF`, superficies blancas `#FFFFFF` (`border-radius: 22px`), barra flotante esmerilada, tinta carbón `#0F0F0E`, acento de contraste accesible `#536B00` (6.05:1 AA) y realces insignia Volt `#D4F75C` con texto `#0F0F0E` (15.76:1) sobre rejilla de puntos `dots`.
- **Aislamiento total de los widgets táctiles (`#40`–`#42`)**: Todas las variables de textura SVG (`feTurbulence`), tintas (`#2C2418`, `#22335A`), papel pastel (`#F7E7A1`, `#D7E6EE`, `#F3D7CF`, `#DDE9C6`), corcho procedural y chinchetas 3D viven encapsuladas dentro de `.tactile-postit-board`, `.tactile-cork-stage` y `.tactile-legal-pad` con `color-scheme: light` para funcionar sin sangrado cromático tanto en pieles claras como oscuras.
- **`CrmSchedulePlanner` (`#43`)**: Componente ES6 independiente (`static/js/controls-tactile-schedule.js` + `static/css/components-tactile-schedule.css`) con selector de 12 meses, calendario `7×6`, franja semanal interactiva, vistas `Día por Horas` (`08:00–20:00`), `Semana (7 Días)` y `Resumen Mes`, filtros por tipo (`Cita`, `Recordatorio`, `Llamada`, `Cierre`), formulario de alta por slot horario y eliminación con `Deshacer`. También integrado como vista **`Agenda`** dentro de `static/spatial-dashboard.html`.
