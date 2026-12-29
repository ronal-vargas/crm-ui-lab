# CRM UI Lab

Catálogo interactivo, laboratorio de temas en vivo y librería de **43 controles CRM en HTML5, CSS3 (`@layer`) y JavaScript ES6 puro** (cero frameworks y cero dependencias externas), más una **Vista Demo Espacial completa** (`spatial-dashboard.html`) con agenda de meses/días/horas para que cualquier desarrollador copie componentes y le aplique una piel minimalista, editorial, táctil o glassmórfica accesible a su CRM.

> **Demo en vivo (GitHub Pages):** [https://ronal-vargas.github.io/crm-ui-lab/](https://ronal-vargas.github.io/crm-ui-lab/)  
> **Simulador Móvil Flutter en vivo:** [https://ronal-vargas.github.io/crm-ui-lab/mobile-preview.html](https://ronal-vargas.github.io/crm-ui-lab/mobile-preview.html)  
> **Descargar Demo Android (.APK):** [crm-ui-lab-demo.apk (`v1.0.0-flutter`)](https://github.com/ronal-vargas/crm-ui-lab/releases/download/v1.0.0-flutter/crm-ui-lab-demo.apk)

---

## Versión Flutter Reutilizable (`flutter/`)

Todo el sistema de diseño está portado a **Flutter** con **0 dependencias externas** (solo Flutter SDK):

- **`flutter/packages/crm_ui_lab_kit`**: paquete reutilizable listo para copiar o importar en cualquier app Flutter (`9` skins con **72/72 pares WCAG 2.2 AA**, `6` fondos ambientales, cristal espacial `CrmGlassSurface`/`CrmGlassSidebar`, los **43 controles interactivos `#01`–`#43`**, Post-its/Corcho/Legal Pad aislados del tema oscuro y `CrmSchedulePlanner`).
- **`flutter/apps/crm_ui_lab_demo`**: app demo móvil/tablet/web con arquitectura MVVM (`ChangeNotifier` + `ListenableBuilder`), catálogo buscable con botón `</>` para copiar snippets Dart, Dashboard Espacial de 7 vistas y `ThemeStudio` móvil.
- **`static/mobile-preview.html`**: simulador realista de smartphone (`Pixel 9`, `iPhone 16 Pro`, `Compacto`, `Tablet` + rotación) ejecutando la compilación real de **Flutter Web** (`static/flutter-web/`) con selector externo en vivo de los 9 skins, código QR SVG escaneable y descarga directa del `.APK`.

```yaml
# Reutilizar el kit en cualquier proyecto Flutter:
dependencies:
  crm_ui_lab_kit:
    path: ../ruta/a/crm-ui-lab/flutter/packages/crm_ui_lab_kit
```

---

## Qué incluye

- **1. Motor de Perfiles & Tokens CSS (`ThemeStudio`)**:
  - 9 pieles prediseñadas con auditoría WCAG 2.2 AA: **Twenty Light**, **Linear Dark**, **Espresso Mono**, **Graphite & Electric Lime**, **Vertix Spatial Glass**, **Refract Liquid Dark**, **Limora Olive & Lime**, **Folio Warm Paper** y **CRM v2 · Lumen Volt** (`#F3F3EF` + `#0F0F0E` + `#D4F75C` sobre rejilla de puntos).
  - Creación de perfiles personalizados (persistencia JSON en FastAPI local o `localStorage` automático en modo demo estático) y restauración segura de prediseñados.
  - Editor cromático en vivo con auditoría perceptual **WCAG 2.2 AA + APCA `Lc`**, 8 tipografías, escala de radios (`0px`–`12px`), densidad (`Estándar` / `Compacta 0.78×`) y **exportador CSS `:root`**.
- **2. Motor de Backgrounds & Lienzo (`BackgroundManager`)**:
  - `01 · Mesh gradient` (4 colores editables en vivo, CSS puro).
  - `02 · Aurora` (3 cintas animadas con Play/Pause, velocidad, opacidad y modo de onda).
  - `03 · Imagen personalizada` (drag & drop, opacidad, blur y ajuste `cover`/`contain`/`repeat`).
  - `04 · Dithering` (Bayer 4×4 en Canvas 2D con selector de 2 colores o sincronización de marca).
  - `05 · Rejilla de puntos` (Canvas interactivo reactivo al cursor/touch con 0% CPU en reposo).
  - `06 · Escena Espacial` (3 ambientes arquitectónicos CSS/SVG puros sin imágenes externas: `Sunlit`, `Noir`, `Atelier` con velo y blur ajustables).
- **Floating Glass Sidebar**: colapsable (`Ctrl+B` / `⌘B`), tooltips flotantes, bandeja de mensajes sincronizada con el Modal `#31`, enlace directo a la **Vista Demo Espacial** y **Modo cristal espacial multicapa** (`isolation: isolate` + `::before`).
- **43 Objetos Interactivos (`#01`–`#43`)**:
  - **A. Entradas y Numéricos (01–07):** validación tardía (*Reward Early, Punish Late*), moneda/teléfono con `tabular-nums`, API token con entropía, buscador global (`Ctrl+K` / `⌘K`), stepper acelerado, slider simple/doble y textarea auto-grow.
  - **B. Selección y Pastillas (08–13):** switch toggle, checkbox tri-estado, radio pills / segmented control deslizante, radio clásico, filter pills y chips dinámicos.
  - **C. Listas, Fechas y Archivos (14–19):** dropdown select custom, listbox multi-select (`Space`), combobox WAI-ARIA 1.2 (`aria-activedescendant`), date & time picker, swatch/hex picker y file dropzone.
  - **D. Botones y Progreso (20–23):** jerarquía de botones + smart tooltips (`500 ms → 0 ms`) + split button, botón asíncrono sin salto de ancho, progress bar (3 formatos), quota meter y skeletons.
  - **E. KPI, Datos y Contenedores (24–30):** sparkline SVG, micro-barras, bullet chart, tarjeta Kanban, tabla CRM con edición en celda y barra masiva, acordeón CSS Grid (`0fr → 1fr`) y tabs deslizantes.
  - **F. Capas Flotantes (31–33):** modal de mensajes con protección de borrador, slide-over drawer (`400px`) y toasts apilados con `Deshacer` + menú contextual (`⋮`).
  - **G. Espacial & Glass (34–39):** Barra de Comando IA con Orbe CSS vivo, Matriz KPI 2×2 con Spotlight Radial (`clip-path: circle()`), Cash-Flow 12m con trama diagonal accesible, Medidor de Cuota Split (liquidado + pendiente tramado), Tarjeta Corporativa 3D (flip 180° + capa de escarcha *Freeze*) y Dock Flotante Espacial (`ResizeObserver` + menú `+` `135°`).
  - **H. Post-its Táctiles Aislados & Schedule (40–43):** Notas Adhesivas tipo Post-it de 4 colores con cinta translúcida aisladas del tema global, Tablero de Corcho con fichas rayadas y chincheta 3D, Bloc Amarillo Legal con doble margen rojo y tachado en tinta roja, y **Schedule CRM completo** (12 meses, calendario mensual, franja semanal, grilla horaria `08:00–20:00`, citas y recordatorios con *Deshacer*).
- **Vista Demo Completa (`static/spatial-dashboard.html`)**: Dashboard CRM espacial de 7 vistas operativas (`Resumen`, `Actividad`, `Tarjetas & Límites`, `Pipeline & Facturas`, `Agenda`, `Reportes`, `Apariencia & Skins`) con riel solapado, topbar ahumada con orbe IA, paleta `⌘K`, multidivisa en vivo, curva Bézier 30d con scrubbing, modales reales, barra masiva con exportación CSV y sincronización bidireccional con `ThemeStudio`.

---

## Guía Maestra para Desarrolladores y Agentes de IA

Toda la especificación genérica (tokens OKLCH, reglas WCAG 2.2/APCA, 7 leyes de movimiento GPU-only, 8 recetas copiables A–H, contratos de los 33 controles, checklist de 25 reglas de auditoría y prompt maestro para agentes) está unificada en:

👉 **[CRM_UI_LAB_MASTER_GUIDE.md](./CRM_UI_LAB_MASTER_GUIDE.md)**

---

## Cómo copiar y usar en tu CRM

1. Abre la demo y ajusta tu tema en **ThemeStudio**.
2. Pulsa **Exportar `:root`** y pega las variables en tu hoja de estilos global (junto con las capas `@layer reset, tokens, base, layouts, components, utilities;`).
3. Haz clic en **`</>`** en cualquier tarjeta para copiar su HTML y extrae su clase ES6 desde `static/js/` (o usa `CRM_UI_LAB_MASTER_GUIDE.md` para que un agente lo adapte a React, Vue, Svelte, etc.).

---

## Estructura del repositorio

```text
crm-ui-lab/
├── static/                         # Portal 100% estático (publicado en GitHub Pages)
│   ├── index.html
│   ├── favicon.svg / favicon.ico
│   ├── .nojekyll
│   ├── css/                        # @layer, sidebar, controles y backgrounds
│   └── js/                         # Clases ES6 independientes sin dependencias
├── app/                            # Backend opcional FastAPI (persistencia JSON local)
│   ├── main.py
│   └── data/color_profiles.json
├── .github/workflows/
│   └── deploy-pages.yml            # Despliegue automático a GitHub Pages
├── CRM_UI_LAB_MASTER_GUIDE.md      # Manual maestro genérico + reglas para agentes IA
├── requirements.txt
└── README.md
```

---

## Ejecutar localmente

### Opción 1 — Modo Estático (igual que GitHub Pages)
No requiere build ni Node.js. Sirve `static/` con cualquier servidor estático:
```bash
python -m http.server 8080 --directory static
```
Abre `http://127.0.0.1:8080`. Los perfiles personalizados y preferencias se guardan en `localStorage`.

### Opción 2 — Con Backend FastAPI (persistencia JSON en disco)
```bash
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/WSL: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Abre `http://127.0.0.1:8000`. Los perfiles creados se guardan en `app/data/color_profiles.json` y las imágenes subidas en `static/uploads/`.

---

## Licencia

Distribuido como recurso abierto para la comunidad frontend. Ajusta la licencia (p. ej. `MIT`) según tus necesidades antes de publicar.
