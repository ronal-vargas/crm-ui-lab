function esc(v) {
  return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export class TapedStickyNotesBoard {
  constructor(rootEl, { onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.grid = rootEl.querySelector('[data-postit-grid]');
    this.form = rootEl.querySelector('[data-postit-form]');
    this.kickerInput = rootEl.querySelector('[data-postit-kicker]');
    this.titleInput = rootEl.querySelector('[data-postit-title]');
    this.bodyInput = rootEl.querySelector('[data-postit-body]');
    this.onNotify = onNotify || (() => {});
    this.selectedTone = 'yellow';
    this.notes = [
      { id: 'n1', tone: 'yellow', kicker: 'ESTA SEMANA', title: '3 tratos por cerrar', body: 'Valor $122.4k · revisar firmas antes del viernes.', done: false },
      { id: 'n2', tone: 'blue', kicker: 'SIN RESPUESTA', title: 'Grace Delaney', body: 'Sin contacto hace 21 días · llamar hoy.', done: false },
      { id: 'n3', tone: 'pink', kicker: 'VENCIDAS', title: '2 tareas atrasadas', body: 'Reactivar propuesta de Silverleaf.', done: false },
      { id: 'n4', tone: 'green', kicker: 'META Q4', title: '$101.6k restantes', body: 'Meridian Trust cubre el 100% del objetivo.', done: false }
    ];
    this.bind();
    this.render();
  }

  bind() {
    this.root.querySelectorAll('[data-postit-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedTone = btn.dataset.postitTone;
        this.root.querySelectorAll('[data-postit-tone]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = this.titleInput?.value.trim();
      if (!title) return;
      const note = {
        id: `n-${Date.now()}`,
        tone: this.selectedTone,
        kicker: (this.kickerInput?.value.trim() || 'NOTA').toUpperCase(),
        title,
        body: this.bodyInput?.value.trim() || 'Recordatorio rápido del tablero.',
        done: false
      };
      this.notes.push(note);
      if (this.kickerInput) this.kickerInput.value = '';
      if (this.titleInput) this.titleInput.value = '';
      if (this.bodyInput) this.bodyInput.value = '';
      this.render();
      this.onNotify(`Post-it añadido: ${note.title}`, 'ok');
    });
  }

  render() {
    if (!this.grid) return;
    this.grid.innerHTML = this.notes.map((n) => `
      <article class="postit-note" data-tone="${n.tone}" data-done="${n.done}">
        <div class="postit-top">
          <span class="postit-kicker">${esc(n.kicker)}</span>
          <span class="postit-actions">
            <button type="button" class="postit-icon-btn" data-note-toggle="${n.id}" aria-label="${n.done ? 'Reabrir nota' : 'Marcar hecha'}">✓</button>
            <button type="button" class="postit-icon-btn" data-note-del="${n.id}" aria-label="Eliminar nota">×</button>
          </span>
        </div>
        <strong class="postit-title">${esc(n.title)}</strong>
        <p class="postit-body">${esc(n.body)}</p>
      </article>
    `).join('');

    this.grid.querySelectorAll('[data-note-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = this.notes.find((x) => x.id === b.dataset.noteToggle);
        if (n) n.done = !n.done;
        this.render();
      });
    });

    this.grid.querySelectorAll('[data-note-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = this.notes.findIndex((x) => x.id === b.dataset.noteDel);
        if (idx === -1) return;
        const [removed] = this.notes.splice(idx, 1);
        this.render();
        this.onNotify(`Post-it eliminado`, 'warn', {
          undoLabel: 'Deshacer',
          onUndo: () => {
            this.notes.splice(idx, 0, removed);
            this.render();
          }
        });
      });
    });
  }
}

export class PinnedCorkIndexCards {
  constructor(rootEl, { onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.colsEl = rootEl.querySelector('[data-cork-cols]');
    this.addBtn = rootEl.querySelector('[data-cork-add]');
    this.onNotify = onNotify || (() => {});
    this.cards = [
      { id: 'ck1', stage: 'lead', company: 'VANTAGE AERO', logo: 'V', title: 'Programación de hangares', value: 33000, prio: 'Low', date: 'Ene 30', owner: 'TW' },
      { id: 'ck2', stage: 'qualified', company: 'VANTAGE AERO', logo: 'V', title: 'Rastreador de mantenimiento', value: 61000, prio: 'Medium', date: 'Ene 17', owner: 'MB' },
      { id: 'ck3', stage: 'lead', company: 'SOLARIS TECH', logo: 'S', title: 'Portal comercial Q1', value: 28500, prio: 'High', date: 'Ene 24', owner: 'RV' }
    ];
    this.addBtn?.addEventListener('click', () => {
      const id = `ck-${Date.now()}`;
      this.cards.push({
        id,
        stage: 'lead',
        company: 'NORTE LOGÍSTICA',
        logo: 'N',
        title: 'Flujo de despacho CRM',
        value: 44000,
        prio: 'Medium',
        date: 'Feb 04',
        owner: 'ER'
      });
      this.render();
      this.onNotify('Nueva ficha fijada en el corcho', 'ok');
    });
    this.render();
  }

  render() {
    if (!this.colsEl) return;
    const defs = [
      { id: 'lead', label: 'Prospecto', odds: 10 },
      { id: 'qualified', label: 'Calificado', odds: 35 }
    ];

    this.colsEl.innerHTML = defs.map((st) => {
      const list = this.cards.filter((c) => c.stage === st.id);
      const total = list.reduce((s, c) => s + c.value, 0);
      const width = Math.min(100, Math.round((total / 150000) * 100));
      return `
        <div class="cork-col">
          <div class="cork-stage-head" data-stage="${st.id}">
            <div class="cork-stage-top">
              <strong class="cork-stage-title">${st.label}</strong>
              <span class="cork-stage-count tnum">${list.length}</span>
            </div>
            <div class="cork-stage-meta">
              <strong class="tnum">$${(total / 1000).toFixed(1)}k</strong>
              <span>${st.odds}% prob.</span>
            </div>
            <div class="cork-odds-track"><div class="cork-odds-fill" style="width:${width}%"></div></div>
          </div>
          ${list.map((c) => `
            <article class="cork-index-card" data-stage="${st.id}">
              <span class="cork-pin" aria-hidden="true"></span>
              <div class="cork-card-head">
                <span class="cork-company"><span class="cork-logo-tile">${esc(c.logo)}</span>${esc(c.company)}</span>
                <button type="button" class="cork-move-btn" data-cork-move="${c.id}" title="Mover de columna">⇄ ${st.id === 'lead' ? 'Calificado' : 'Prospecto'}</button>
              </div>
              <div class="cork-ruled-body">
                <div class="cork-deal-title">${esc(c.title)}</div>
                <div class="cork-deal-val-row">
                  <strong class="cork-deal-val tnum">$${Math.round(c.value / 1000)}k</strong>
                  <span class="cork-prio-tag" data-prio="${c.prio}">${esc(c.prio)}</span>
                </div>
              </div>
              <div class="cork-card-foot">
                <span class="tnum">${esc(c.date)}</span>
                <span class="cork-avatar">${esc(c.owner)}</span>
              </div>
            </article>
          `).join('')}
        </div>
      `;
    }).join('');

    this.colsEl.querySelectorAll('[data-cork-move]').forEach((b) => {
      b.addEventListener('click', () => {
        const card = this.cards.find((x) => x.id === b.dataset.corkMove);
        if (!card) return;
        card.stage = card.stage === 'lead' ? 'qualified' : 'lead';
        this.render();
        this.onNotify(`Ficha movida a ${card.stage === 'lead' ? 'Prospecto' : 'Calificado'}`, 'info');
      });
    });
  }
}

export class LegalPadTaskSheet {
  constructor(rootEl, { onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.form = rootEl.querySelector('[data-pad-form]');
    this.input = rootEl.querySelector('[data-pad-input]');
    this.prio = rootEl.querySelector('[data-pad-prio]');
    this.listEl = rootEl.querySelector('[data-pad-list]');
    this.onNotify = onNotify || (() => {});
    this.tasks = [
      { id: 't1', group: 'overdue', title: 'Reactivar propuesta con Julian (Silverleaf)', time: 'Hace 2 días', prio: 'High', done: false },
      { id: 't2', group: 'overdue', title: 'Agendar taller técnico con Vantage Aero', time: 'Ayer', prio: 'Medium', done: false },
      { id: 't3', group: 'today', title: 'Enviar MSA corregido a Olivia', time: '10:30 AM', prio: 'High', done: false },
      { id: 't4', group: 'today', title: 'Llamar a Caleb para firma final', time: '11:15 AM', prio: 'High', done: false },
      { id: 't5', group: 'today', title: 'Seguimiento Juniper & Vale', time: '4:00 PM', prio: 'Low', done: false }
    ];
    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = this.input?.value.trim();
      if (!title) return;
      this.tasks.push({
        id: `t-${Date.now()}`,
        group: 'today',
        title,
        time: '5:00 PM',
        prio: this.prio?.value || 'Medium',
        done: false
      });
      if (this.input) this.input.value = '';
      this.render();
      this.onNotify(`Tarea añadida al bloc: ${title}`, 'ok');
    });
    this.render();
  }

  render() {
    if (!this.listEl) return;
    const renderGroup = (key, label) => {
      const items = this.tasks.filter((t) => t.group === key);
      const pending = items.filter((t) => !t.done).length;
      return `
        <div class="pad-group-head" data-tone="${key}">
          <span>${label}</span>
          <span class="pad-count tnum">${pending}</span>
        </div>
        ${items.map((t) => `
          <div class="pad-task-row" data-done="${t.done}">
            <div class="pad-check-col">
              <button type="button" class="pad-check" role="checkbox" aria-checked="${t.done}" data-pad-check="${t.id}" aria-label="Marcar ${esc(t.title)}">
                <svg viewBox="0 0 16 16"><polyline points="2.5 8.5 6.5 12.5 13.5 3.5"/></svg>
              </button>
            </div>
            <div class="pad-task-text"><span>${esc(t.title)}</span></div>
            <div class="pad-task-meta">
              <span class="pad-time tnum" data-overdue="${key === 'overdue' && !t.done}">${esc(t.time)}</span>
              <span class="cork-prio-tag" data-prio="${t.prio}">${esc(t.prio)}</span>
            </div>
          </div>
        `).join('')}
      `;
    };

    this.listEl.innerHTML = renderGroup('overdue', 'Vencidas') + renderGroup('today', 'Hoy');

    this.listEl.querySelectorAll('[data-pad-check]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = this.tasks.find((x) => x.id === b.dataset.padCheck);
        if (t) t.done = !t.done;
        this.render();
      });
    });
  }
}

const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const WEEKDAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

function isoDate(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function parseIso(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function mondayOfWeek(dateObj) {
  const copy = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export class CrmSchedulePlanner {
  constructor(rootEl, { onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.onNotify = onNotify || (() => {});
    this.todayIso = '2026-12-29';
    this.selectedDate = '2026-12-29';
    this.viewYear = 2026;
    this.viewMonth = 11; // Dic
    this.mode = 'day'; // day | week | month
    this.filterType = 'ALL';
    this.composerOpen = false;

    this.events = [
      { id: 'ev1', date: '2026-12-29', hour: '09:00', duration: '1 h', type: 'Llamada', title: 'Stand-up comercial pipeline Q4', account: 'Equipo Ventas', done: true },
      { id: 'ev2', date: '2026-12-29', hour: '11:00', duration: '1 h', type: 'Cita', title: 'Negociación SLA final', account: 'Grupo Andino', done: false },
      { id: 'ev3', date: '2026-12-29', hour: '16:00', duration: '30 min', type: 'Recordatorio', title: 'Enviar propuesta actualizada PDF', account: 'Solaris Tech', done: false },
      { id: 'ev4', date: '2026-12-30', hour: '10:00', duration: '1 h', type: 'Cierre', title: 'Firma contrato anual Enterprise', account: 'Banco Meridiano', done: false },
      { id: 'ev5', date: '2026-12-31', hour: '12:00', duration: '30 min', type: 'Recordatorio', title: 'Cerrar pronóstico mensual', account: 'Dirección', done: false },
      { id: 'ev6', date: '2027-01-05', hour: '14:00', duration: '2 h', type: 'Cita', title: 'Taller de migración técnica', account: 'Norte Logística', done: false },
      { id: 'ev7', date: '2027-02-10', hour: '10:00', duration: '1 h', type: 'Llamada', title: 'Revisión trimestral de renovación', account: 'Vega Retail', done: false }
    ];

    this.buildShell();
    this.render();
  }

  buildShell() {
    this.root.innerHTML = `
      <div class="crm-schedule">
        <aside class="sch-side">
          <div class="sch-month-head">
            <button type="button" class="crm-btn crm-btn--outline crm-btn--icon" data-sch-prev aria-label="Mes anterior">‹</button>
            <strong class="sch-month-title" data-sch-month-title></strong>
            <button type="button" class="crm-btn crm-btn--outline crm-btn--icon" data-sch-next aria-label="Mes siguiente">›</button>
          </div>
          <div class="sch-months-grid" data-sch-months></div>
          <div class="sch-weekdays">${WEEKDAYS_ES.map((w) => `<span>${w}</span>`).join('')}</div>
          <div class="sch-cal-grid" data-sch-cal></div>
          <div class="flex-between">
            <span class="crm-hint mono tnum" data-sch-summary></span>
            <button type="button" class="crm-btn crm-btn--ghost" style="font-size:11px" data-sch-today>Hoy</button>
          </div>
        </aside>

        <section class="sch-main">
          <div class="sch-toolbar">
            <div class="flex-row" style="gap:5px">
              <button type="button" class="mini-opt-btn" data-sch-mode="day" aria-pressed="true">Día por Horas</button>
              <button type="button" class="mini-opt-btn" data-sch-mode="week" aria-pressed="false">Semana (7 Días)</button>
              <button type="button" class="mini-opt-btn" data-sch-mode="month" aria-pressed="false">Resumen Mes</button>
            </div>
            <div class="flex-row" style="gap:5px">
              <button type="button" class="profile-chip" data-sch-type="ALL" aria-pressed="true">Todos</button>
              <button type="button" class="profile-chip" data-sch-type="Cita" aria-pressed="false">Cita</button>
              <button type="button" class="profile-chip" data-sch-type="Recordatorio" aria-pressed="false">Recordatorio</button>
              <button type="button" class="profile-chip" data-sch-type="Llamada" aria-pressed="false">Llamada</button>
              <button type="button" class="profile-chip" data-sch-type="Cierre" aria-pressed="false">Cierre</button>
              <button type="button" class="crm-btn" data-sch-toggle-composer>+ Agendar</button>
            </div>
          </div>

          <div class="sch-week-strip" data-sch-week-strip></div>

          <form class="sch-composer" data-sch-composer hidden>
            <div class="crm-field"><label class="crm-label">Título</label><div class="crm-input-wrap"><input data-ev-title class="crm-input" placeholder="Ej. Demo ejecutiva Q1" required></div></div>
            <div class="crm-field"><label class="crm-label">Cuenta / Contacto</label><div class="crm-input-wrap"><input data-ev-account class="crm-input" placeholder="Ej. Solaris Tech"></div></div>
            <div class="crm-field"><label class="crm-label">Tipo</label><div class="crm-input-wrap"><select data-ev-type class="crm-input" style="appearance:auto;-webkit-appearance:auto"><option>Cita</option><option>Recordatorio</option><option>Llamada</option><option>Cierre</option></select></div></div>
            <div class="crm-field"><label class="crm-label">Fecha</label><div class="crm-input-wrap"><input data-ev-date type="date" class="crm-input tnum" required></div></div>
            <div class="crm-field"><label class="crm-label">Hora</label><div class="crm-input-wrap"><select data-ev-hour class="crm-input tnum" style="appearance:auto;-webkit-appearance:auto">${HOURS.map((h) => `<option>${h}</option>`).join('')}</select></div></div>
            <div class="crm-field"><label class="crm-label">Duración</label><div class="crm-input-wrap"><select data-ev-dur class="crm-input" style="appearance:auto;-webkit-appearance:auto"><option>30 min</option><option selected>1 h</option><option>2 h</option></select></div></div>
            <div class="flex-row" style="grid-column:1 / -1;justify-content:flex-end;gap:8px">
              <button type="button" class="crm-btn crm-btn--ghost" data-sch-cancel>Cancelar</button>
              <button type="submit" class="crm-btn">Guardar en agenda</button>
            </div>
          </form>

          <div data-sch-body></div>
        </section>
      </div>
    `;

    this.root.querySelector('[data-sch-prev]').addEventListener('click', () => {
      this.viewMonth -= 1;
      if (this.viewMonth < 0) { this.viewMonth = 11; this.viewYear -= 1; }
      this.render();
    });
    this.root.querySelector('[data-sch-next]').addEventListener('click', () => {
      this.viewMonth += 1;
      if (this.viewMonth > 11) { this.viewMonth = 0; this.viewYear += 1; }
      this.render();
    });
    this.root.querySelector('[data-sch-today]').addEventListener('click', () => {
      this.selectedDate = this.todayIso;
      this.viewYear = 2026;
      this.viewMonth = 11;
      this.render();
    });

    this.root.querySelectorAll('[data-sch-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mode = btn.dataset.schMode;
        this.render();
      });
    });

    this.root.querySelectorAll('[data-sch-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filterType = btn.dataset.schType;
        this.render();
      });
    });

    this.root.querySelector('[data-sch-toggle-composer]').addEventListener('click', () => {
      this.openComposer(this.selectedDate, '11:00');
    });
    this.root.querySelector('[data-sch-cancel]').addEventListener('click', () => {
      this.composerOpen = false;
      this.root.querySelector('[data-sch-composer]').hidden = true;
    });

    this.root.querySelector('[data-sch-composer]').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const title = form.querySelector('[data-ev-title]').value.trim();
      const account = form.querySelector('[data-ev-account]').value.trim() || 'Cuenta CRM';
      const type = form.querySelector('[data-ev-type]').value;
      const date = form.querySelector('[data-ev-date]').value || this.selectedDate;
      const hour = form.querySelector('[data-ev-hour]').value;
      const duration = form.querySelector('[data-ev-dur]').value;
      if (!title) return;
      this.events.push({ id: `ev-${Date.now()}`, date, hour, duration, type, title, account, done: false });
      this.selectedDate = date;
      const dt = parseIso(date);
      this.viewYear = dt.getFullYear();
      this.viewMonth = dt.getMonth();
      form.querySelector('[data-ev-title]').value = '';
      form.querySelector('[data-ev-account]').value = '';
      this.composerOpen = false;
      form.hidden = true;
      this.render();
      this.onNotify(`${type} agendada: ${title} (${date} ${hour})`, 'ok');
    });
  }

  openComposer(date, hour = '11:00') {
    const form = this.root.querySelector('[data-sch-composer]');
    if (!form) return;
    this.composerOpen = true;
    form.hidden = false;
    form.querySelector('[data-ev-date]').value = date;
    form.querySelector('[data-ev-hour]').value = hour;
    form.querySelector('[data-ev-title]').focus();
  }

  filteredEvents() {
    return this.events.filter((ev) => this.filterType === 'ALL' || ev.type === this.filterType);
  }

  render() {
    this.root.querySelector('[data-sch-month-title]').textContent = `${MONTHS_ES[this.viewMonth]} ${this.viewYear}`;
    this.root.querySelectorAll('[data-sch-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.schMode === this.mode)));
    this.root.querySelectorAll('[data-sch-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.schType === this.filterType)));

    // 12-Month Strip
    const monthsEl = this.root.querySelector('[data-sch-months]');
    monthsEl.innerHTML = MONTHS_SHORT.map((lbl, idx) => {
      const prefix = `${this.viewYear}-${String(idx + 1).padStart(2, '0')}`;
      const hasEv = this.events.some((ev) => ev.date.startsWith(prefix));
      return `<button type="button" class="sch-month-btn" data-pick-m="${idx}" data-has="${hasEv}" aria-pressed="${idx === this.viewMonth}">${lbl}</button>`;
    }).join('');
    monthsEl.querySelectorAll('[data-pick-m]').forEach((b) => {
      b.addEventListener('click', () => {
        this.viewMonth = Number(b.dataset.pickM);
        this.render();
      });
    });

    // Monthly 7x6 grid
    const first = new Date(this.viewYear, this.viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(this.viewYear, this.viewMonth, 1 - startOffset);
    const calEl = this.root.querySelector('[data-sch-cal]');
    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const iso = isoDate(d.getFullYear(), d.getMonth(), d.getDate());
      const count = this.filteredEvents().filter((e) => e.date === iso).length;
      const dots = Array.from({ length: Math.min(3, count) }).map(() => '<span class="sch-day-dot"></span>').join('');
      cells.push(`
        <button type="button" class="sch-day-cell tnum" data-pick-date="${iso}" data-outside="${d.getMonth() !== this.viewMonth}" data-today="${iso === this.todayIso}" aria-pressed="${iso === this.selectedDate}">
          <span>${d.getDate()}</span>
          <span class="sch-day-dots">${dots}</span>
        </button>
      `);
    }
    calEl.innerHTML = cells.join('');
    calEl.querySelectorAll('[data-pick-date]').forEach((b) => {
      b.addEventListener('click', () => {
        this.selectedDate = b.dataset.pickDate;
        const dt = parseIso(this.selectedDate);
        this.viewYear = dt.getFullYear();
        this.viewMonth = dt.getMonth();
        this.render();
      });
    });

    const monthPrefix = `${this.viewYear}-${String(this.viewMonth + 1).padStart(2, '0')}`;
    const monthCount = this.events.filter((e) => e.date.startsWith(monthPrefix)).length;
    this.root.querySelector('[data-sch-summary]').textContent = `${monthCount} en ${MONTHS_SHORT[this.viewMonth]}`;

    // Week Strip
    const mon = mondayOfWeek(parseIso(this.selectedDate));
    const weekDays = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      return { iso: isoDate(d.getFullYear(), d.getMonth(), d.getDate()), label: WEEKDAYS_ES[i], num: d.getDate() };
    });
    const stripEl = this.root.querySelector('[data-sch-week-strip]');
    stripEl.innerHTML = weekDays.map((w) => {
      const cnt = this.filteredEvents().filter((e) => e.date === w.iso).length;
      return `
        <button type="button" class="sch-wday-btn" data-pick-wday="${w.iso}" aria-pressed="${w.iso === this.selectedDate}">
          <span>${w.label}</span>
          <strong class="tnum">${w.num}</strong>
          <span style="font-size:9.5px;opacity:.78">${cnt ? `${cnt} evt` : '—'}</span>
        </button>
      `;
    }).join('');
    stripEl.querySelectorAll('[data-pick-wday]').forEach((b) => {
      b.addEventListener('click', () => {
        this.selectedDate = b.dataset.pickWday;
        const dt = parseIso(this.selectedDate);
        this.viewYear = dt.getFullYear();
        this.viewMonth = dt.getMonth();
        this.render();
      });
    });

    // Body View
    const bodyEl = this.root.querySelector('[data-sch-body]');
    if (this.mode === 'day') {
      bodyEl.innerHTML = `
        <div class="sch-hours">
          ${HOURS.map((h) => {
            const list = this.filteredEvents().filter((e) => e.date === this.selectedDate && e.hour === h);
            return `
              <div class="sch-hour-row">
                <div class="sch-hour-label tnum">${h}</div>
                <div class="sch-hour-slot">
                  ${list.map((ev) => `
                    <div class="sch-event" data-type="${esc(ev.type)}" data-done="${ev.done}">
                      <div style="min-width:0">
                        <strong style="display:block">${esc(ev.title)}</strong>
                        <small class="muted">${esc(ev.type)} · ${esc(ev.account)} · ${esc(ev.duration)}</small>
                      </div>
                      <div class="flex-row" style="gap:4px;flex-shrink:0">
                        <button type="button" class="crm-btn crm-btn--outline" style="height:24px;min-height:24px;padding:0 7px;font-size:11px" data-ev-toggle="${ev.id}">${ev.done ? 'Reabrir' : '✓'}</button>
                        <button type="button" class="crm-btn crm-btn--ghost" style="height:24px;min-height:24px;padding:0 6px;font-size:12px" data-ev-del="${ev.id}" aria-label="Eliminar evento">×</button>
                      </div>
                    </div>
                  `).join('')}
                  <button type="button" class="sch-slot-add" data-slot-add="${h}">+ Agendar a las ${h}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (this.mode === 'week') {
      bodyEl.innerHTML = `
        <div class="sch-week-matrix" style="max-height:440px;overflow-y:auto">
          <table class="sch-week-table">
            <thead>
              <tr><th>Hora</th>${weekDays.map((w) => `<th>${w.label} ${w.num}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${HOURS.map((h) => `
                <tr>
                  <td class="mono muted">${h}</td>
                  ${weekDays.map((w) => {
                    const evs = this.filteredEvents().filter((e) => e.date === w.iso && e.hour === h);
                    return `<td><button type="button" class="sch-matrix-cell" data-matrix-add="${w.iso}|${h}">${evs.map((e) => `<span class="sch-mini-pill">${esc(e.title)}</span>`).join('')}</button></td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      const monthEvs = this.filteredEvents().filter((e) => e.date.startsWith(monthPrefix)).sort((a, b) => `${a.date}${a.hour}`.localeCompare(`${b.date}${b.hour}`));
      bodyEl.innerHTML = monthEvs.length
        ? `<div class="flex-col" style="gap:6px">${monthEvs.map((ev) => `
            <div class="sch-event" data-type="${esc(ev.type)}" data-done="${ev.done}">
              <div>
                <strong>${esc(ev.title)}</strong>
                <div class="crm-hint tnum">${esc(ev.date)} · ${esc(ev.hour)} · ${esc(ev.type)} · ${esc(ev.account)}</div>
              </div>
              <div class="flex-row" style="gap:4px">
                <button type="button" class="crm-btn crm-btn--outline" style="height:24px;min-height:24px;padding:0 7px;font-size:11px" data-ev-toggle="${ev.id}">${ev.done ? 'Reabrir' : '✓'}</button>
                <button type="button" class="crm-btn crm-btn--ghost" style="height:24px;min-height:24px;padding:0 6px;font-size:12px" data-ev-del="${ev.id}">×</button>
              </div>
            </div>
          `).join('')}</div>`
        : `<p class="crm-hint" style="padding:18px;text-align:center">Sin eventos registrados en ${MONTHS_ES[this.viewMonth]}.</p>`;
    }

    bodyEl.querySelectorAll('[data-slot-add]').forEach((b) => {
      b.addEventListener('click', () => this.openComposer(this.selectedDate, b.dataset.slotAdd));
    });
    bodyEl.querySelectorAll('[data-matrix-add]').forEach((b) => {
      b.addEventListener('click', () => {
        const [dt, hr] = b.dataset.matrixAdd.split('|');
        this.selectedDate = dt;
        this.openComposer(dt, hr);
      });
    });
    bodyEl.querySelectorAll('[data-ev-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const ev = this.events.find((x) => x.id === b.dataset.evToggle);
        if (ev) ev.done = !ev.done;
        this.render();
      });
    });
    bodyEl.querySelectorAll('[data-ev-del]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = this.events.findIndex((x) => x.id === b.dataset.evDel);
        if (idx === -1) return;
        const [removed] = this.events.splice(idx, 1);
        this.render();
        this.onNotify(`Evento eliminado: ${removed.title}`, 'warn', {
          undoLabel: 'Deshacer',
          onUndo: () => {
            this.events.splice(idx, 0, removed);
            this.render();
          }
        });
      });
    });
  }
}
