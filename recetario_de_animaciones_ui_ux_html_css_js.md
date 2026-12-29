# Guía y Recetario de Ingeniería de Movimiento UI/UX (HTML, CSS & Vanilla JS)

> **Propósito para el Agente de IA:** Este documento actúa como tu sistema de diseño cinético y manual de reglas estrictas. Tu objetivo es auditar el código HTML, CSS y JavaScript de este proyecto e implementar micro-interacciones, transiciones de estado y retroalimentación táctil que hagan que el portal se sienta **vivo, fluido, profesional y de alta precisión**, sin depender de librerías pesadas externas.

---

## 1. Reglas de Oro (Restricciones Estrictas para el Agente)

Antes de sugerir o escribir cualquier animación en el proyecto, debes cumplir obligatoriamente con estas 5 leyes:

1. **Rendimiento a 60/120 FPS (GPU-Only):** Queda estrictamente prohibido animar propiedades que fuercen el recálculo del diseño (*Layout Thrashing*) como `width`, `height`, `top`, `left`, `margin` o `padding`. **Solo debes animar `transform` (`translate`, `scale`, `rotate`), `opacity` y `clip-path`** (o `grid-template-rows` para acordeones modernos).
2. **Cero Curvas Lineales o por Defecto:** Nunca uses `linear` o el `ease` genérico para movimientos espaciales. Usa siempre las variables CSS definidas en la sección de Tokens.
3. **Asimetría Temporal:** Entrar no es igual que salir. Las animaciones de aparición (modales, menús) deben tomar entre `200ms` y `300ms` con desaceleración suave. Las animaciones de cierre o salida deben ser un 25-30% más rápidas (`150ms` - `200ms`) para que la interfaz no se sienta lenta ni estorbe al usuario.
4. **Respeto a la Accesibilidad:** Toda animación espacial debe estar envuelta o neutralizada si el usuario tiene activada la preferencia `@media (prefers-reduced-motion: reduce)`.
5. **Interrumpibilidad:** Nunca bloquees la interacción del usuario con `setTimeout` rígidos que impidan revertir un estado a mitad de camino. Prioriza transiciones CSS reactivas a clases o atributos `data-state`.

---

## 2. Tokens Base de Movimiento (Variables CSS Globales)

*Instrucción para el Agente:* Verifica si estas variables existen en el `:root` de la hoja de estilos principal. Si no existen, inyéctalas antes de aplicar las recetas.

```css
:root {
  /* Curvas de aceleración (Easings de grado industrial) */
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);       /* Ideal para entradas de elementos y hover suave */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);        /* Rápido al inicio, frenado de lujo (Modales, Drawers) */
  --ease-in-out-cubic: cubic-bezier(0.65, 0, 0.35, 1);   /* Cambios de estado dentro de la pantalla */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);      /* Rebote sutil para iconos, checks o badges (No abusar) */

  /* Duraciones estándar */
  --duration-instant: 100ms;  /* Feedback táctil (:active) */
  --duration-fast: 180ms;     /* Hover en botones, tooltips, cierres */
  --duration-normal: 280ms;   /* Apertura de tarjetas, tabs, dropdowns */
  --duration-slow: 450ms;     /* Transiciones de sección o carga inicial */
}

/* Regla global de accesibilidad */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 3. Catálogo de Recetas Aplicables (HTML + CSS + JS)

*Instrucción para el Agente:* Analiza los componentes actuales del portal del usuario y busca oportunidades para aplicar las siguientes recetas según corresponda.

### Receta A: Feedback Táctil en Botones y Controles ("Tactile Press")
**Cuándo usar:** En todos los botones primarios, secundarios y enlaces tipo botón del portal para eliminar la sensación estática.
* **Detalle técnico:** Al pasar el cursor se eleva sutilmente o brilla; al hacer clic (`:active`) se comprime ligeramente simulando un botón físico real.

```css
.btn-interactive {
  transition: transform var(--duration-fast) var(--ease-out-quart),
              background-color var(--duration-fast) ease,
              box-shadow var(--duration-fast) var(--ease-out-quart);
  will-change: transform;
}

.btn-interactive:hover {
  transform: translateY(-1px);
}

.btn-interactive:active {
  transform: scale(0.97) translateY(0);
  transition-duration: var(--duration-instant);
}
```

---

### Receta B: Tarjetas Vivas con Elevación y Foco ("Elevated Card")
**Cuándo usar:** En grillas de servicios, productos, artículos, métricas de dashboard o portafolios.
* **Detalle técnico:** Combina una traslación vertical mínima con una sombra multicapa que solo aparece en `:hover` usando opacidad en un pseudo-elemento (mucho más rápido para la GPU que animar `box-shadow` directamente) o bordes sutiles iluminados.

```css
.card-interactive {
  position: relative;
  transition: transform var(--duration-normal) var(--ease-out-expo),
              border-color var(--duration-normal) ease;
}

.card-interactive::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.12);
  opacity: 0;
  transition: opacity var(--duration-normal) var(--ease-out-expo);
  pointer-events: none;
}

.card-interactive:hover {
  transform: translateY(-4px);
}

.card-interactive:hover::after {
  opacity: 1;
}
```

---

### Receta C: Indicador Deslizante de Navegación / Pestañas ("Sliding Pill")
**Cuándo usar:** Barras de navegación, filtros de categorías o sistemas de pestañas (Tabs). En lugar de cambiar bruscamente el color de fondo de una pestaña a otra, una píldora de fondo viaja suavemente hacia el elemento seleccionado.

```html
<div class="tabs-container" data-sliding-tabs>
  <div class="tab-indicator"></div>
  <button class="tab-btn active">Resumen</button>
  <button class="tab-btn">Proyectos</button>
  <button class="tab-btn">Configuración</button>
</div>
```

```css
.tabs-container {
  position: relative;
  display: inline-flex;
  background: rgba(0, 0, 0, 0.05);
  padding: 4px;
  border-radius: 10px;
}

.tab-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  background: #ffffff;
  border-radius: 7px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  transition: transform var(--duration-normal) var(--ease-out-expo),
              width var(--duration-normal) var(--ease-out-expo);
  z-index: 0;
}

.tab-btn {
  position: relative;
  z-index: 1;
  background: transparent;
  border: none;
  padding: 8px 16px;
  cursor: pointer;
}
```

```javascript
function initSlidingTabs() {
  document.querySelectorAll('[data-sliding-tabs]').forEach(container => {
    const indicator = container.querySelector('.tab-indicator');
    const buttons = container.querySelectorAll('.tab-btn');

    const moveIndicator = (el) => {
      indicator.style.width = `${el.offsetWidth}px`;
      indicator.style.transform = `translateX(${el.offsetLeft}px)`;
    };

    // Posición inicial sin animación
    const active = container.querySelector('.tab-btn.active') || buttons[0];
    if (active) {
      indicator.style.transition = 'none';
      moveIndicator(active);
      requestAnimationFrame(() => {
        indicator.style.transition = '';
      });
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        moveIndicator(btn);
      });
    });
  });
}
```

---

### Receta D: Entrada Escalonada al Hacer Scroll ("Staggered Scroll Reveal")
**Cuándo usar:** Para secciones largas, listas de características o grillas que entran en el viewport al bajar por el portal. Evita que toda la página aparezca de golpe o con retrasos pesados.
* **Regla UX:** Desplazamiento corto (`16px` máximo). Movimientos de `50px` o más se ven anticuados y marean al usuario.

```css
[data-reveal] {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity var(--duration-slow) var(--ease-out-expo),
              transform var(--duration-slow) var(--ease-out-expo);
  transition-delay: calc(var(--stagger-index, 0) * 60ms);
}

[data-reveal].is-visible {
  opacity: 1;
  transform: translateY(0);
}
```

```javascript
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // Solo animar una vez para mantener profesionalismo
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Asignar índice automático a hermanos dentro de un grupo
  document.querySelectorAll('[data-reveal-group]').forEach(group => {
    group.querySelectorAll('[data-reveal]').forEach((item, index) => {
      item.style.setProperty('--stagger-index', index);
    });
  });

  document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el));
}
```

---

### Receta E: Acordeones y Desplegables sin Saltos ("Zero-JS-Height Accordion")
**Cuándo usar:** Preguntas frecuentes (FAQs), submenús, detalles ocultos en tarjetas.
* **Detalle técnico:** Usa el truco moderno de CSS Grid (`0fr` a `1fr`) para animar hacia una altura automática sin medir el DOM con JavaScript.

```html
<div class="accordion-item" data-open="false">
  <button class="accordion-trigger">Ver detalles técnicos</button>
  <div class="accordion-wrapper">
    <div class="accordion-inner">
      <p>Contenido fluido sin cortes bruscos.</p>
    </div>
  </div>
</div>
```

```css
.accordion-wrapper {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows var(--duration-normal) var(--ease-out-expo),
              opacity var(--duration-fast) ease;
}

.accordion-item[data-open="true"] .accordion-wrapper {
  grid-template-rows: 1fr;
  opacity: 1;
}

.accordion-inner {
  overflow: hidden;
}
```

---

### Receta F: Modales, Menús y Ventanas Emergentes con Escala Óptica ("Optical Popover")
**Cuándo usar:** Dropdowns de perfil, modales de confirmación, tooltips.
* **Regla UX:** Un modal nunca debe escalar desde `scale(0)` (efecto caricaturesco). Debe escalar desde **`scale(0.95)` a `scale(1)`** acompañado de `opacity` y originarse desde el punto donde se invocó (`transform-origin`).

```css
.modal-backdrop {
  opacity: 0;
  pointer-events: none;
  backdrop-filter: blur(4px);
  transition: opacity var(--duration-fast) ease;
}

.modal-panel {
  opacity: 0;
  transform: scale(0.96) translateY(8px);
  transition: opacity var(--duration-fast) ease,
              transform var(--duration-fast) ease;
}

/* Estado Abierto (Entrada suave y elegante) */
.modal-backdrop.is-open {
  opacity: 1;
  pointer-events: auto;
  transition-duration: var(--duration-normal);
}

.modal-backdrop.is-open .modal-panel {
  opacity: 1;
  transform: scale(1) translateY(0);
  transition: opacity var(--duration-normal) var(--ease-out-expo),
              transform var(--duration-normal) var(--ease-out-expo);
}
```

---

### Receta G: Transición Fluida entre Vistas / Filtros ("View Transitions API Nativa")
**Cuándo usar:** Cuando el usuario filtra elementos de una galería/tabla en JavaScript o cambia el contenido principal del DOM dinámicamente.
* **Detalle técnico:** Envuelve la mutación del DOM en `document.startViewTransition` con degradación elegante (*graceful fallback*) para navegadores que no lo soporten.

```javascript
function updateDOMWithTransition(updateCallback) {
  if (!document.startViewTransition) {
    updateCallback();
    return;
  }
  document.startViewTransition(() => {
    updateCallback();
  });
}

// Ejemplo de uso al filtrar tarjetas en el portal:
// updateDOMWithTransition(() => filtrarTarjetasPorCategoria('diseno'));
```

---

### Receta H: Micro-interacción de Estado en Botones de Acción ("Stateful Morph Button")
**Cuándo usar:** Formularios de contacto, botones de "Copiar enlace", "Guardar" o "Enviar", reemplazando alertas intrusivas por una confirmación viva dentro del mismo botón.

```css
.btn-stateful {
  position: relative;
  overflow: hidden;
}

.btn-stateful .btn-label,
.btn-stateful .btn-feedback {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: transform var(--duration-normal) var(--ease-out-expo),
              opacity var(--duration-fast) ease;
}

.btn-stateful .btn-feedback {
  position: absolute;
  inset: 0;
  justify-content: center;
  transform: translateY(100%);
  opacity: 0;
}

.btn-stateful.is-success .btn-label {
  transform: translateY(-100%);
  opacity: 0;
}

.btn-stateful.is-success .btn-feedback {
  transform: translateY(0);
  opacity: 1;
}
```

---

## 4. Protocolo de Trabajo para el Agente de IA

Cuando el desarrollador te pida mejorar el portal basándote en este archivo, sigue exactamente estos pasos:

1. **Escaneo del Proyecto:** Lee los archivos `.html`, `.css` y `.js` actuales del proyecto para identificar la estructura semántica (navegación, hero, tarjetas, botones, formularios, modales, pestañas o listas filtrables).
2. **Propuesta Basada en Intereses (No Saturar):** No apliques todas las animaciones a todo al mismo tiempo. Un portal profesional respira. Presenta una tabla o lista breve al usuario indicando:
   * *Componente detectado en su HTML* $\rightarrow$ *Receta recomendada* $\rightarrow$ *Por qué mejorará la percepción de calidad*.
3. **Implementación Limpia y Modular:**
   * Crea o actualiza una sección dedicada a tokens de movimiento (`--ease-*`, `--duration-*`) en su CSS.
   * Encapsula la lógica JavaScript de UI de forma limpia sin romper sus eventos o lógica de negocio existente.
   * Verifica que ningún estilo introducido cause desbordamientos horizontales (`overflow-x`) ni parpadeos de contenido invisible si falla JavaScript (asegura que el contenido crítico sea accesible).