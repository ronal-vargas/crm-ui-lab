const STAGE_COLORS = {
  Prospecto: '#94A3B8',
  Calificado: '#2563EB',
  Propuesta: '#7C3AED',
  Negociación: '#D97706',
  Ganado: '#0D9488'
};

export class SmartTooltipGroup {
  constructor(toolbarEl) {
    this.toolbar = toolbarEl;
    this.buttons = Array.from(toolbarEl.querySelectorAll('[data-smart-tip]'));
    this.tipEl = document.getElementById('smartTooltip');
    this.warm = false;
    this.openTimer = null;
    this.coolTimer = null;
    this.init();
  }

  init() {
    if (!this.tipEl) {
      this.tipEl = document.createElement('div');
      this.tipEl.id = 'smartTooltip';
      this.tipEl.className = 'smart-tooltip';
      this.tipEl.setAttribute('role', 'tooltip');
      document.body.appendChild(this.tipEl);
    }

    this.buttons.forEach((btn) => {
      const show = () => {
        clearTimeout(this.openTimer);
        clearTimeout(this.coolTimer);
        const delay = this.warm ? 0 : 500;
        this.openTimer = setTimeout(() => {
          const r = btn.getBoundingClientRect();
          this.tipEl.textContent = btn.dataset.smartTip;
          this.tipEl.style.left = `${r.left + r.width / 2}px`;
          this.tipEl.style.top = `${r.top - 8}px`;
          this.tipEl.setAttribute('data-open', 'true');
          this.warm = true;
        }, delay);
      };
      const hide = () => {
        clearTimeout(this.openTimer);
        this.tipEl.setAttribute('data-open', 'false');
        this.coolTimer = setTimeout(() => { this.warm = false; }, 650);
      };
      btn.addEventListener('mouseenter', show);
      btn.addEventListener('focus', show);
      btn.addEventListener('mouseleave', hide);
      btn.addEventListener('blur', hide);
    });
  }
}

export class SplitButton {
  constructor(rootEl, { onAction } = {}) {
    this.root = rootEl;
    this.mainBtn = rootEl.querySelector('.split-btn__main');
    this.caretBtn = rootEl.querySelector('.split-btn__caret');
    this.menu = rootEl.querySelector('.crm-popover-panel');
    this.onAction = onAction || (() => {});
    this.isOpen = false;
    this.init();
  }

  init() {
    this.mainBtn?.addEventListener('click', () => this.onAction('Guardar trato'));
    this.caretBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    this.menu?.querySelectorAll('[data-split-opt]').forEach((item) => {
      item.addEventListener('click', () => {
        this.close();
        this.onAction(item.dataset.splitOpt);
      });
    });
    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.root.contains(e.target)) this.close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  toggle() {
    this.isOpen = !this.isOpen;
    this.caretBtn.setAttribute('aria-expanded', String(this.isOpen));
    this.menu.setAttribute('data-open', String(this.isOpen));
  }

  close() {
    this.isOpen = false;
    this.caretBtn.setAttribute('aria-expanded', 'false');
    this.menu.setAttribute('data-open', 'false');
  }
}

export class AsyncButton {
  constructor(buttonEl, statusEl, { onDone } = {}) {
    this.btn = buttonEl;
    this.statusEl = statusEl;
    this.onDone = onDone || (() => {});
    this.busy = false;
    this.btn.addEventListener('click', () => this.trigger());
  }

  trigger() {
    if (this.busy) return;
    this.busy = true;
    this.btn.setAttribute('aria-busy', 'true');
    this.btn.setAttribute('aria-disabled', 'true');
    if (this.statusEl) this.statusEl.textContent = 'Guardando cambios en el servidor...';

    setTimeout(() => {
      this.btn.setAttribute('aria-busy', 'false');
      this.btn.setAttribute('data-state', 'done');
      if (this.statusEl) this.statusEl.textContent = 'Cambios guardados correctamente.';
      this.onDone();

      setTimeout(() => {
        this.btn.removeAttribute('data-state');
        this.btn.removeAttribute('aria-disabled');
        this.busy = false;
      }, 1500);
    }, 1150);
  }
}

export class ProgressShowcase {
  constructor(rootEl) {
    this.fill = rootEl.querySelector('[data-prog-fill]');
    this.pctLabel = rootEl.querySelector('[data-prog-pct]');
    this.steps = Array.from(rootEl.querySelectorAll('.pipeline-step'));
    this.stageLabel = rootEl.querySelector('[data-stage-label]');
    this.init(rootEl);
  }

  init(rootEl) {
    rootEl.querySelectorAll('[data-prog-set]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.progSet);
        if (this.fill) this.fill.style.transform = `scaleX(${val / 100})`;
        if (this.pctLabel) this.pctLabel.textContent = `${val}%`;
      });
    });

    this.steps.forEach((step, idx) => {
      step.addEventListener('click', () => {
        this.steps.forEach((s, i) => s.setAttribute('data-active', String(i <= idx)));
        if (this.stageLabel) this.stageLabel.textContent = step.dataset.stage;
      });
    });
  }
}

export class QuotaMeter {
  constructor(rootEl) {
    this.fill = rootEl.querySelector('.crm-meter-fill');
    this.pctEl = rootEl.querySelector('[data-meter-pct]');
    this.stateEl = rootEl.querySelector('[data-meter-state]');
    this.meterEl = rootEl.querySelector('[role="meter"]');
    this.slider = rootEl.querySelector('[data-meter-range]');
    if (this.slider) {
      this.slider.addEventListener('input', () => this.update(Number(this.slider.value)));
      this.update(Number(this.slider.value));
    }
  }

  update(val) {
    const pct = Math.min(100, Math.max(0, val));
    let tone = 'ok';
    let text = 'Saludable';
    if (pct >= 90) { tone = 'err'; text = 'Crítico'; }
    else if (pct >= 75) { tone = 'warn'; text = 'Precaución'; }

    this.fill.style.transform = `scaleX(${pct / 100})`;
    this.fill.setAttribute('data-tone', tone);
    this.meterEl?.setAttribute('aria-valuenow', String(pct));
    if (this.pctEl) this.pctEl.textContent = `${pct}%`;
    if (this.stateEl) {
      this.stateEl.className = `delta-pill ${tone}`;
      this.stateEl.textContent = text;
    }
  }
}

export class SkeletonToggle {
  constructor(rootEl) {
    this.btn = rootEl.querySelector('[data-skel-toggle]');
    this.skelView = rootEl.querySelector('[data-skel-loading]');
    this.realView = rootEl.querySelector('[data-skel-real]');
    this.loading = true;
    this.btn?.addEventListener('click', () => {
      this.loading = !this.loading;
      this.skelView.hidden = !this.loading;
      this.realView.hidden = this.loading;
      this.btn.textContent = this.loading ? 'Ver datos reales' : 'Simular carga';
    });
  }
}

export class Sparkline {
  constructor(rootEl, { data = [] } = {}) {
    this.root = rootEl;
    this.svg = rootEl.querySelector('svg');
    this.readout = rootEl.querySelector('[data-spark-readout]');
    this.data = data.length ? data : [92, 95, 93, 98, 102, 100, 104, 108, 107, 112, 111, 115, 114, 118, 121, 119, 123, 120, 125, 127, 124, 129, 128, 132, 130, 134, 133, 137, 136, 141];
    this.render();
  }

  render() {
    const w = 320;
    const h = 72;
    const pad = 6;
    const min = Math.min(...this.data) * 0.96;
    const max = Math.max(...this.data) * 1.02;
    const pts = this.data.map((v, i) => ({
      x: pad + (i / (this.data.length - 1)) * (w - pad * 2),
      y: h - pad - ((v - min) / Math.max(1, max - min)) * (h - pad * 2),
      val: v,
      day: i + 1
    }));

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${h} L${pts[0].x.toFixed(1)},${h} Z`;
    const gradId = `sparkGrad-${Math.random().toString(36).slice(2, 7)}`;

    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    this.svg.innerHTML = `
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-primary)" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="var(--accent-primary)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${areaPath}" fill="url(#${gradId})"/>
      <path d="${linePath}" fill="none" stroke="var(--accent-primary)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      <line data-cursor-line x1="0" y1="0" x2="0" y2="${h}" stroke="var(--border-control)" stroke-dasharray="3 3" opacity="0"/>
      <circle data-cursor-dot cx="0" cy="0" r="4" fill="var(--bg-surface)" stroke="var(--accent-primary)" stroke-width="2" opacity="0"/>
    `;

    const line = this.svg.querySelector('[data-cursor-line]');
    const dot = this.svg.querySelector('[data-cursor-dot]');
    const last = pts[pts.length - 1];
    if (this.readout) this.readout.textContent = `Día ${last.day} · $${last.val}k`;

    this.svg.addEventListener('pointermove', (e) => {
      const r = this.svg.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
      const idx = Math.round(ratio * (pts.length - 1));
      const p = pts[idx];
      line.setAttribute('x1', String(p.x));
      line.setAttribute('x2', String(p.x));
      line.setAttribute('opacity', '1');
      dot.setAttribute('cx', String(p.x));
      dot.setAttribute('cy', String(p.y));
      dot.setAttribute('opacity', '1');
      if (this.readout) this.readout.textContent = `Día ${p.day} · $${p.val}k`;
    });

    this.svg.addEventListener('pointerleave', () => {
      line.setAttribute('opacity', '0');
      dot.setAttribute('opacity', '0');
      if (this.readout) this.readout.textContent = `Día ${last.day} · $${last.val}k`;
    });
  }
}

export class MicroBarChart {
  constructor(rootEl) {
    this.grid = rootEl.querySelector('.micro-bars');
    this.readout = rootEl.querySelector('[data-bar-readout]');
    this.series = [
      { m: 'Ene', v: 42 }, { m: 'Feb', v: 58 }, { m: 'Mar', v: 51 }, { m: 'Abr', v: 64 },
      { m: 'May', v: 72 }, { m: 'Jun', v: 68 }, { m: 'Jul', v: 79 }, { m: 'Ago', v: 74 },
      { m: 'Sep', v: 88 }, { m: 'Oct', v: 94 }, { m: 'Nov', v: 85 }, { m: 'Dic', v: 106 }
    ];
    this.activeIdx = this.series.length - 1;
    this.render();
  }

  render() {
    const max = Math.max(...this.series.map((s) => s.v));
    this.grid.innerHTML = this.series.map((s, idx) => `
      <button type="button" class="micro-bar-btn" data-bar-idx="${idx}" data-active="${idx === this.activeIdx}" aria-label="${s.m}: ${s.v} tratos">
        <span class="micro-bar-col" style="height:${Math.round((s.v / max) * 100)}%"></span>
      </button>
    `).join('');

    const setActive = (idx) => {
      this.activeIdx = idx;
      this.grid.querySelectorAll('[data-bar-idx]').forEach((b, i) => b.setAttribute('data-active', String(i === idx)));
      const item = this.series[idx];
      if (this.readout) this.readout.textContent = `${item.m}: ${item.v} tratos`;
    };

    this.grid.querySelectorAll('[data-bar-idx]').forEach((btn) => {
      const idx = Number(btn.dataset.barIdx);
      btn.addEventListener('mouseenter', () => setActive(idx));
      btn.addEventListener('focus', () => setActive(idx));
      btn.addEventListener('click', () => setActive(idx));
    });
    setActive(this.activeIdx);
  }
}

export class BulletComplianceCard {
  constructor(rootEl) {
    const pct = 82;
    const circle = rootEl.querySelector('[data-ring-progress]');
    const label = rootEl.querySelector('[data-ring-label]');
    if (circle) {
      const r = 27;
      const c = 2 * Math.PI * r;
      circle.style.strokeDasharray = String(c);
      circle.style.strokeDashoffset = String(c * (1 - pct / 100));
    }
    if (label) label.textContent = `${pct}%`;
  }
}

export class KanbanDealCard {
  constructor(cardEl, { onOpenDrawer, onOpenMenu } = {}) {
    this.card = cardEl;
    this.dealId = cardEl.dataset.dealId;
    cardEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-card-menu]')) return;
      onOpenDrawer?.(this.dealId);
    });
    cardEl.querySelector('[data-card-menu]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      onOpenMenu?.(e.currentTarget, this.dealId);
    });
  }
}

export class InlineDataTable {
  constructor(rootEl, { rows = [], onOpenDrawer, onOpenMenu, onBulkMessage, onNotify } = {}) {
    this.root = rootEl;
    this.tbody = rootEl.querySelector('tbody');
    this.masterCheck = rootEl.querySelector('[data-tbl-master]');
    this.bulkBar = rootEl.querySelector('.bulk-bar');
    this.bulkCount = rootEl.querySelector('[data-bulk-count]');
    this.totalEl = rootEl.querySelector('[data-tbl-total]');
    this.rows = rows.map((r) => ({ ...r }));
    this.selected = new Set();
    this.sortCol = 'amount';
    this.sortDir = 'desc';
    this.lastDeleted = null;
    this.onOpenDrawer = onOpenDrawer || (() => {});
    this.onOpenMenu = onOpenMenu || (() => {});
    this.onBulkMessage = onBulkMessage || (() => {});
    this.onNotify = onNotify || (() => {});
    this.init();
  }

  init() {
    this.root.querySelectorAll('[data-sort-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const col = btn.dataset.sortCol;
        if (this.sortCol === col) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        else { this.sortCol = col; this.sortDir = 'asc'; }
        this.render();
      });
    });

    this.masterCheck?.addEventListener('click', () => {
      if (this.selected.size < this.rows.length) {
        this.rows.forEach((r) => this.selected.add(r.id));
      } else {
        this.selected.clear();
      }
      this.render();
    });

    this.root.querySelector('[data-bulk-clear]')?.addEventListener('click', () => {
      this.selected.clear();
      this.render();
    });

    this.root.querySelector('[data-bulk-stage]')?.addEventListener('click', () => {
      this.rows.forEach((r) => {
        if (this.selected.has(r.id)) r.stage = 'Negociación';
      });
      this.render();
      this.onNotify(`${this.selected.size} tratos movidos a Negociación`, 'ok');
    });

    this.root.querySelector('[data-bulk-msg]')?.addEventListener('click', () => {
      const names = this.rows.filter((r) => this.selected.has(r.id)).map((r) => r.account);
      this.onBulkMessage(names);
    });

    this.root.querySelector('[data-bulk-delete]')?.addEventListener('click', () => {
      const removed = this.rows.filter((r) => this.selected.has(r.id));
      if (!removed.length) return;
      this.lastDeleted = [...removed];
      this.rows = this.rows.filter((r) => !this.selected.has(r.id));
      this.selected.clear();
      this.render();
      this.onNotify(`${removed.length} registros eliminados`, 'warn', {
        undoLabel: 'Deshacer',
        onUndo: () => {
          this.rows.push(...this.lastDeleted);
          this.lastDeleted = null;
          this.render();
        }
      });
    });

    this.render();
  }

  getRow(id) {
    return this.rows.find((r) => r.id === id);
  }

  updateRow(id, patch) {
    const row = this.getRow(id);
    if (!row) return null;
    const prev = { ...row };
    Object.assign(row, patch);
    this.render();
    return prev;
  }

  sortedRows() {
    const copy = [...this.rows];
    copy.sort((a, b) => {
      let va = a[this.sortCol];
      let vb = b[this.sortCol];
      if (this.sortCol === 'amount') {
        return this.sortDir === 'asc' ? va - vb : vb - va;
      }
      va = String(va).toLowerCase();
      vb = String(vb).toLowerCase();
      return this.sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return copy;
  }

  render() {
    const list = this.sortedRows();
    this.root.querySelectorAll('thead th[data-col]').forEach((th) => {
      if (th.dataset.col === this.sortCol) th.setAttribute('aria-sort', this.sortDir === 'asc' ? 'ascending' : 'descending');
      else th.setAttribute('aria-sort', 'none');
    });

    this.tbody.innerHTML = list.map((r) => {
      const isSel = this.selected.has(r.id);
      const dotColor = STAGE_COLORS[r.stage] || '#94A3B8';
      return `
        <tr data-row-id="${r.id}" data-selected="${isSel}">
          <td>
            <button type="button" role="checkbox" class="crm-check-btn" data-row-check="${r.id}" aria-checked="${isSel}" aria-label="Seleccionar ${escapeHtml(r.account)}">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline class="check-path" points="3.5 8.5 6.5 11.5 12.5 4.5"/></svg>
            </button>
          </td>
          <td>
            <button type="button" class="stage-pill" style="font-weight:600" data-row-open="${r.id}">${escapeHtml(r.account)}</button>
          </td>
          <td>
            <span class="inline-cell" tabindex="0" data-edit-stage="${r.id}" title="Clic o Enter para editar etapa">
              <span class="status-dot" style="background:${dotColor}"></span>
              <span>${escapeHtml(r.stage)}</span>
            </span>
          </td>
          <td class="text-right tnum">
            <span class="inline-cell" tabindex="0" data-edit-amount="${r.id}" title="Clic o Enter para editar monto">
              $${r.amount.toLocaleString('en-US')}
            </span>
          </td>
          <td class="tnum muted">${escapeHtml(r.closeDate)}</td>
          <td class="text-right">
            <button type="button" class="crm-btn crm-btn--ghost crm-btn--icon" data-row-menu="${r.id}" aria-label="Opciones de ${escapeHtml(r.account)}">⋮</button>
          </td>
        </tr>
      `;
    }).join('');

    const total = this.rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    if (this.totalEl) this.totalEl.textContent = `$${total.toLocaleString('en-US')}`;

    const count = this.selected.size;
    if (this.masterCheck) {
      if (count === 0) this.masterCheck.setAttribute('aria-checked', 'false');
      else if (count === this.rows.length) this.masterCheck.setAttribute('aria-checked', 'true');
      else this.masterCheck.setAttribute('aria-checked', 'mixed');
    }
    if (this.bulkBar) this.bulkBar.setAttribute('data-open', String(count > 0));
    if (this.bulkCount) this.bulkCount.textContent = `${count} seleccionadas`;

    this.tbody.querySelectorAll('[data-row-check]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.rowCheck;
        if (this.selected.has(id)) this.selected.delete(id);
        else this.selected.add(id);
        this.render();
      });
    });

    this.tbody.querySelectorAll('[data-row-open]').forEach((btn) => {
      btn.addEventListener('click', () => this.onOpenDrawer(btn.dataset.rowOpen));
    });

    this.tbody.querySelectorAll('[data-row-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onOpenMenu(btn, btn.dataset.rowMenu);
      });
    });

    this.tbody.querySelectorAll('[data-edit-amount]').forEach((cell) => {
      const start = () => this.beginAmountEdit(cell, cell.dataset.editAmount);
      cell.addEventListener('click', start);
      cell.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); start(); } });
    });

    this.tbody.querySelectorAll('[data-edit-stage]').forEach((cell) => {
      const start = () => this.beginStageEdit(cell, cell.dataset.editStage);
      cell.addEventListener('click', start);
      cell.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); start(); } });
    });
  }

  beginAmountEdit(cell, id) {
    if (cell.querySelector('input')) return;
    const row = this.getRow(id);
    if (!row) return;
    const prev = row.amount;
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '100';
    input.className = 'inline-cell-input tnum';
    input.value = String(prev);
    cell.replaceWith(input);
    input.focus();
    input.select();

    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      if (save) {
        const val = Math.max(0, Number(input.value) || 0);
        row.amount = val;
        if (val !== prev) this.onNotify(`Monto actualizado: $${val.toLocaleString('en-US')}`, 'ok');
      }
      this.render();
    };
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  beginStageEdit(cell, id) {
    if (cell.querySelector('select')) return;
    const row = this.getRow(id);
    if (!row) return;
    const prev = row.stage;
    const select = document.createElement('select');
    select.className = 'inline-cell-select';
    Object.keys(STAGE_COLORS).forEach((st) => {
      const o = document.createElement('option');
      o.value = st;
      o.textContent = st;
      if (st === prev) o.selected = true;
      select.appendChild(o);
    });
    cell.replaceWith(select);
    select.focus();

    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      if (save && select.value !== prev) {
        row.stage = select.value;
        this.onNotify(`${row.account} → ${row.stage}`, 'info');
      }
      this.render();
    };
    select.addEventListener('change', () => finish(true));
    select.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') finish(false);
    });
    select.addEventListener('blur', () => finish(true));
  }
}

export class Accordion {
  constructor(rootEl) {
    this.items = Array.from(rootEl.querySelectorAll('.accordion-item'));
    this.items.forEach((item) => {
      const btn = item.querySelector('.accordion-trigger');
      btn?.addEventListener('click', () => {
        const next = item.getAttribute('data-open') !== 'true';
        item.setAttribute('data-open', String(next));
        btn.setAttribute('aria-expanded', String(next));
      });
    });
  }
}

export class SlidingTabs {
  constructor(rootEl) {
    this.bar = rootEl.querySelector('[role="tablist"]');
    this.tabs = Array.from(rootEl.querySelectorAll('[role="tab"]'));
    this.panels = Array.from(rootEl.querySelectorAll('[role="tabpanel"]'));
    this.indicator = rootEl.querySelector('.tabs-indicator');
    this.activeIdx = 0;
    this.init();
  }

  init() {
    this.tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => this.select(idx));
      tab.addEventListener('keydown', (e) => {
        let next = idx;
        if (e.key === 'ArrowRight') next = (idx + 1) % this.tabs.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + this.tabs.length) % this.tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = this.tabs.length - 1;
        else return;
        e.preventDefault();
        this.select(next);
        this.tabs[next].focus();
      });
    });
    this.select(0, true);
    window.addEventListener('resize', () => this.moveIndicator(true));
  }

  select(idx, instant = false) {
    this.activeIdx = idx;
    this.tabs.forEach((t, i) => {
      const active = i === idx;
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });
    this.panels.forEach((p, i) => {
      p.hidden = i !== idx;
    });
    this.moveIndicator(instant);
  }

  moveIndicator(instant) {
    const tab = this.tabs[this.activeIdx];
    if (!tab || !this.indicator) return;
    if (instant) this.indicator.style.transition = 'none';
    const scale = tab.offsetWidth / 100;
    this.indicator.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${scale})`;
    if (instant) {
      requestAnimationFrame(() => { this.indicator.style.transition = ''; });
    }
  }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
