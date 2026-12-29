import { wcagContrast } from './theme-studio.js';

export class DropdownSelect {
  constructor(rootEl, { options = [], value = null, onChange } = {}) {
    this.root = rootEl;
    this.trigger = rootEl.querySelector('.crm-select-trigger');
    this.labelEl = rootEl.querySelector('[data-select-label]');
    this.panel = rootEl.querySelector('.crm-popover-panel');
    this.options = options;
    this.selected = value ?? options[0]?.value ?? '';
    this.activeIdx = Math.max(0, options.findIndex((o) => o.value === this.selected));
    this.isOpen = false;
    this.onChange = onChange || (() => {});
    this.init();
  }

  init() {
    this.renderOptions();
    this.syncLabel();

    this.trigger.addEventListener('click', () => this.toggle());
    this.trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!this.isOpen) this.open();
        else if (e.key === 'ArrowDown') this.move(1);
        else if (e.key === 'ArrowUp') this.move(-1);
        else this.commit(this.activeIdx);
      } else if (e.key === 'Escape' && this.isOpen) {
        e.preventDefault();
        this.close();
      } else if (e.key === 'Home' && this.isOpen) {
        e.preventDefault();
        this.setActive(0);
      } else if (e.key === 'End' && this.isOpen) {
        e.preventDefault();
        this.setActive(this.options.length - 1);
      }
    });

    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.root.contains(e.target)) this.close();
    });
  }

  renderOptions() {
    this.panel.innerHTML = this.options.map((opt, idx) => `
      <div
        role="option"
        class="crm-option"
        data-opt-idx="${idx}"
        data-active="${idx === this.activeIdx}"
        aria-selected="${opt.value === this.selected}"
      >
        <span class="crm-option__lead">
          ${opt.color ? `<span class="status-dot" style="background:${opt.color}"></span>` : ''}
          <span>${escapeHtml(opt.label)}</span>
        </span>
        <svg class="crm-option__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
    `).join('');

    this.panel.querySelectorAll('[data-opt-idx]').forEach((el) => {
      el.addEventListener('click', () => this.commit(Number(el.dataset.optIdx)));
      el.addEventListener('mouseenter', () => this.setActive(Number(el.dataset.optIdx)));
    });
  }

  syncLabel() {
    const match = this.options.find((o) => o.value === this.selected);
    if (this.labelEl && match) {
      this.labelEl.innerHTML = match.color
        ? `<span class="stage-pill"><span class="status-dot" style="background:${match.color}"></span>${escapeHtml(match.label)}</span>`
        : escapeHtml(match.label);
    }
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  open() {
    this.isOpen = true;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.panel.setAttribute('data-open', 'true');
  }

  close() {
    this.isOpen = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.panel.setAttribute('data-open', 'false');
  }

  move(delta) {
    const next = (this.activeIdx + delta + this.options.length) % this.options.length;
    this.setActive(next);
  }

  setActive(idx) {
    this.activeIdx = idx;
    this.panel.querySelectorAll('[data-opt-idx]').forEach((el) => {
      el.setAttribute('data-active', String(Number(el.dataset.optIdx) === idx));
    });
  }

  commit(idx) {
    const opt = this.options[idx];
    if (!opt) return;
    this.selected = opt.value;
    this.syncLabel();
    this.renderOptions();
    this.close();
    this.onChange(opt);
  }
}

export class Listbox {
  constructor(rootEl, { groups = [], multi = true, onChange } = {}) {
    this.box = rootEl.querySelector('[role="listbox"]');
    this.counter = rootEl.querySelector('[data-listbox-count]');
    this.multi = multi;
    this.onChange = onChange || (() => {});
    this.items = [];
    this.selected = new Set();
    this.activeIdx = 0;

    let html = '';
    let idx = 0;
    groups.forEach((g) => {
      html += `<div class="crm-listbox-group">${escapeHtml(g.label)}</div>`;
      g.items.forEach((item) => {
        if (item.selected) this.selected.add(item.value);
        this.items.push(item);
        html += `
          <div role="option" class="crm-option" data-lb-idx="${idx}" data-value="${escapeHtml(item.value)}" aria-selected="${Boolean(item.selected)}" data-active="${idx === 0}">
            <span>${escapeHtml(item.label)}</span>
            <svg class="crm-option__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        `;
        idx += 1;
      });
    });
    this.box.innerHTML = html;
    this.optionEls = Array.from(this.box.querySelectorAll('[role="option"]'));
    this.init();
  }

  init() {
    this.optionEls.forEach((el, idx) => {
      el.addEventListener('click', () => {
        this.setActive(idx);
        this.toggleSelect(idx);
      });
    });

    this.box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); this.setActive((this.activeIdx + 1) % this.items.length); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.setActive((this.activeIdx - 1 + this.items.length) % this.items.length); }
      else if (e.key === 'Home') { e.preventDefault(); this.setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); this.setActive(this.items.length - 1); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.toggleSelect(this.activeIdx); }
    });

    this.syncCount();
  }

  setActive(idx) {
    this.activeIdx = idx;
    this.optionEls.forEach((el, i) => {
      el.setAttribute('data-active', String(i === idx));
    });
    this.optionEls[idx]?.scrollIntoView({ block: 'nearest' });
  }

  toggleSelect(idx) {
    const item = this.items[idx];
    if (!item) return;
    if (this.multi) {
      if (this.selected.has(item.value)) this.selected.delete(item.value);
      else this.selected.add(item.value);
    } else {
      this.selected.clear();
      this.selected.add(item.value);
    }
    this.optionEls.forEach((el, i) => {
      el.setAttribute('aria-selected', String(this.selected.has(this.items[i].value)));
    });
    this.syncCount();
    this.onChange(Array.from(this.selected));
  }

  syncCount() {
    if (this.counter) this.counter.textContent = `${this.selected.size} seleccionados`;
  }
}

export class Combobox {
  constructor(rootEl, { items = [], multi = false, initialSelected = [], onSelect, onCreate, idPrefix = 'cb' } = {}) {
    this.root = rootEl;
    this.input = rootEl.querySelector('[role="combobox"]');
    this.listbox = rootEl.querySelector('[role="listbox"]');
    this.chipsBox = rootEl.querySelector('[data-combo-chips]');
    this.items = [...items];
    this.multi = multi;
    this.selected = new Set(initialSelected);
    this.idPrefix = idPrefix;
    this.filtered = [];
    this.activeIdx = -1;
    this.isOpen = false;
    this.onSelect = onSelect || (() => {});
    this.onCreate = onCreate || (() => {});
    this.init();
  }

  init() {
    if (this.multi) this.renderChips();

    this.input.addEventListener('focus', () => this.open());
    this.input.addEventListener('input', () => {
      this.open();
      this.renderList();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!this.isOpen) this.open();
        this.move(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!this.isOpen) this.open();
        this.move(-1);
      } else if (e.key === 'Enter' && this.isOpen && this.activeIdx >= 0) {
        e.preventDefault();
        this.commitIndex(this.activeIdx);
      } else if (e.key === 'Escape') {
        this.close();
      } else if (e.key === 'Backspace' && this.multi && this.input.value === '' && this.selected.size > 0) {
        const last = Array.from(this.selected).pop();
        this.selected.delete(last);
        this.renderChips();
        this.onSelect(this.getSelected());
      }
    });

    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.root.contains(e.target)) this.close();
    });
  }

  getSelected() {
    return Array.from(this.selected);
  }

  setSelected(list) {
    this.selected = new Set(list);
    if (this.multi) this.renderChips();
  }

  open() {
    this.isOpen = true;
    this.input.setAttribute('aria-expanded', 'true');
    this.listbox.setAttribute('data-open', 'true');
    this.renderList();
  }

  close() {
    this.isOpen = false;
    this.activeIdx = -1;
    this.input.setAttribute('aria-expanded', 'false');
    this.input.removeAttribute('aria-activedescendant');
    this.listbox.setAttribute('data-open', 'false');
  }

  move(delta) {
    if (!this.filtered.length) return;
    this.activeIdx = (this.activeIdx + delta + this.filtered.length) % this.filtered.length;
    this.syncActive();
  }

  syncActive() {
    this.listbox.querySelectorAll('[role="option"]').forEach((el, i) => {
      el.setAttribute('data-active', String(i === this.activeIdx));
    });
    const activeEl = this.listbox.querySelector(`[data-cb-idx="${this.activeIdx}"]`);
    if (activeEl) {
      this.input.setAttribute('aria-activedescendant', activeEl.id);
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  renderList() {
    const q = this.input.value.trim();
    const ql = q.toLowerCase();
    const matches = this.items.filter((item) => item.toLowerCase().includes(ql));
    this.filtered = matches.map((m) => ({ type: 'item', label: m }));
    const exact = this.items.some((i) => i.toLowerCase() === ql);
    if (q && !exact) {
      this.filtered.push({ type: 'create', label: q });
    }

    this.activeIdx = this.filtered.length > 0 ? 0 : -1;
    this.listbox.innerHTML = this.filtered.map((entry, idx) => {
      const id = `${this.idPrefix}-opt-${idx}`;
      if (entry.type === 'create') {
        return `<div id="${id}" role="option" class="crm-option crm-option--create" data-cb-idx="${idx}" data-active="${idx === this.activeIdx}">+ Crear nuevo registro: "${escapeHtml(entry.label)}"</div>`;
      }
      const highlighted = highlightMatch(entry.label, q);
      const isSel = this.selected.has(entry.label);
      return `
        <div id="${id}" role="option" class="crm-option" data-cb-idx="${idx}" aria-selected="${isSel}" data-active="${idx === this.activeIdx}">
          <span>${highlighted}</span>
          <svg class="crm-option__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
      `;
    }).join('');

    this.listbox.querySelectorAll('[data-cb-idx]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.commitIndex(Number(el.dataset.cbIdx));
      });
    });

    this.syncActive();
  }

  commitIndex(idx) {
    const entry = this.filtered[idx];
    if (!entry) return;
    let value = entry.label;
    if (entry.type === 'create') {
      this.items.push(value);
      this.onCreate(value);
    }
    if (this.multi) {
      if (this.selected.has(value)) this.selected.delete(value);
      else this.selected.add(value);
      this.input.value = '';
      this.renderChips();
      this.renderList();
      this.onSelect(this.getSelected());
    } else {
      this.selected.clear();
      this.selected.add(value);
      this.input.value = value;
      this.close();
      this.onSelect(value);
    }
  }

  renderChips() {
    if (!this.chipsBox) return;
    this.chipsBox.innerHTML = Array.from(this.selected).map((val) => `
      <span class="crm-chip">
        <span>${escapeHtml(val)}</span>
        <button type="button" class="crm-chip__remove" data-rm-val="${escapeHtml(val)}" aria-label="Quitar ${escapeHtml(val)}">×</button>
      </span>
    `).join('');
    this.chipsBox.querySelectorAll('[data-rm-val]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selected.delete(btn.dataset.rmVal);
        this.renderChips();
        this.onSelect(this.getSelected());
      });
    });
  }
}

export class DateTimePicker {
  constructor(rootEl, { onChange } = {}) {
    this.root = rootEl;
    this.trigger = rootEl.querySelector('.crm-select-trigger');
    this.labelEl = rootEl.querySelector('[data-dp-label]');
    this.panel = rootEl.querySelector('.datepicker-popover');
    this.onChange = onChange || (() => {});
    const now = new Date();
    this.selected = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 30);
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth();
    this.isOpen = false;
    this.init();
  }

  init() {
    this.renderCalendar();
    this.syncLabel();
    this.trigger.addEventListener('click', () => this.toggle());
    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.root.contains(e.target)) this.close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  toggle() {
    this.isOpen = !this.isOpen;
    this.trigger.setAttribute('aria-expanded', String(this.isOpen));
    this.panel.setAttribute('data-open', String(this.isOpen));
  }

  close() {
    this.isOpen = false;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.panel.setAttribute('data-open', 'false');
  }

  syncLabel() {
    const fmt = this.selected.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
    const hh = String(this.selected.getHours()).padStart(2, '0');
    const mm = String(this.selected.getMinutes()).padStart(2, '0');
    this.labelEl.textContent = `${fmt} · ${hh}:${mm}`;
  }

  applyShortcut(kind) {
    const d = new Date();
    if (kind === 'tomorrow') d.setDate(d.getDate() + 1);
    else if (kind === 'plus7') d.setDate(d.getDate() + 7);
    else if (kind === 'monthEnd') d.setMonth(d.getMonth() + 1, 0);
    this.selected.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
    this.viewYear = d.getFullYear();
    this.viewMonth = d.getMonth();
    this.syncLabel();
    this.renderCalendar();
    this.onChange(new Date(this.selected));
  }

  renderCalendar() {
    const monthName = new Date(this.viewYear, this.viewMonth, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    const firstDay = (new Date(this.viewYear, this.viewMonth, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const prevDays = new Date(this.viewYear, this.viewMonth, 0).getDate();
    const today = new Date();
    const cells = [];

    for (let i = firstDay - 1; i >= 0; i -= 1) {
      cells.push({ d: prevDays - i, outside: true });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ d, outside: false });
    }
    while (cells.length < 42) {
      cells.push({ d: cells.length - firstDay - daysInMonth + 1, outside: true });
    }

    const hh = String(this.selected.getHours()).padStart(2, '0');
    const mm = String(this.selected.getMinutes()).padStart(2, '0');

    this.panel.innerHTML = `
      <div class="dp-layout">
        <div class="dp-shortcuts">
          <button type="button" class="dp-shortcut" data-dp-sc="today">Hoy</button>
          <button type="button" class="dp-shortcut" data-dp-sc="tomorrow">Mañana</button>
          <button type="button" class="dp-shortcut" data-dp-sc="plus7">En 7 días</button>
          <button type="button" class="dp-shortcut" data-dp-sc="monthEnd">Cierre mes</button>
        </div>
        <div>
          <div class="dp-cal-head">
            <button type="button" class="dp-nav-btn" data-dp-nav="-1" aria-label="Mes anterior">‹</button>
            <span class="dp-month-label">${escapeHtml(monthName)}</span>
            <button type="button" class="dp-nav-btn" data-dp-nav="1" aria-label="Mes siguiente">›</button>
          </div>
          <div class="dp-weekdays"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
          <div class="dp-days">
            ${cells.map((c) => {
              const isToday = !c.outside && c.d === today.getDate() && this.viewMonth === today.getMonth() && this.viewYear === today.getFullYear();
              const isSel = !c.outside && c.d === this.selected.getDate() && this.viewMonth === this.selected.getMonth() && this.viewYear === this.selected.getFullYear();
              return `<button type="button" class="dp-day ${c.outside ? 'outside' : ''} ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" ${c.outside ? 'disabled' : `data-dp-day="${c.d}"`}>${c.d}</button>`;
            }).join('')}
          </div>
          <div class="dp-time-row">
            <span>Hora</span>
            <input type="time" class="dp-time-input" value="${hh}:${mm}" aria-label="Seleccionar hora">
          </div>
        </div>
      </div>
    `;

    this.panel.querySelectorAll('[data-dp-sc]').forEach((b) => {
      b.addEventListener('click', () => this.applyShortcut(b.dataset.dpSc));
    });
    this.panel.querySelectorAll('[data-dp-nav]').forEach((b) => {
      b.addEventListener('click', () => {
        const dt = new Date(this.viewYear, this.viewMonth + Number(b.dataset.dpNav), 1);
        this.viewYear = dt.getFullYear();
        this.viewMonth = dt.getMonth();
        this.renderCalendar();
      });
    });
    this.panel.querySelectorAll('[data-dp-day]').forEach((b) => {
      b.addEventListener('click', () => {
        this.selected.setFullYear(this.viewYear, this.viewMonth, Number(b.dataset.dpDay));
        this.syncLabel();
        this.renderCalendar();
        this.onChange(new Date(this.selected));
      });
    });
    this.panel.querySelector('.dp-time-input')?.addEventListener('change', (e) => {
      const [h, m] = e.target.value.split(':').map(Number);
      if (Number.isFinite(h) && Number.isFinite(m)) {
        this.selected.setHours(h, m);
        this.syncLabel();
        this.onChange(new Date(this.selected));
      }
    });
  }
}

export class ColorSwatchPicker {
  constructor(rootEl, { getSurfaceColor, onChange } = {}) {
    this.root = rootEl;
    this.swatches = Array.from(rootEl.querySelectorAll('.swatch-btn'));
    this.hexInput = rootEl.querySelector('[data-swatch-hex]');
    this.previewDot = rootEl.querySelector('[data-swatch-preview]');
    this.contrastEl = rootEl.querySelector('[data-swatch-contrast]');
    this.getSurfaceColor = getSurfaceColor || (() => '#171D26');
    this.onChange = onChange || (() => {});
    this.color = this.hexInput?.value || '#C7F000';
    this.init();
  }

  init() {
    this.swatches.forEach((btn) => {
      btn.addEventListener('click', () => this.setColor(btn.dataset.color));
    });
    this.hexInput?.addEventListener('input', () => {
      const clean = this.hexInput.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(clean)) this.setColor(clean.toUpperCase(), false);
    });
    this.render();
  }

  setColor(hex, syncInput = true) {
    this.color = hex.toUpperCase();
    if (syncInput && this.hexInput) this.hexInput.value = this.color;
    this.render();
    this.onChange(this.color);
  }

  render() {
    this.swatches.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.color.toUpperCase() === this.color));
    });
    if (this.previewDot) this.previewDot.style.backgroundColor = this.color;
    if (this.contrastEl) {
      const ratio = wcagContrast(this.color, this.getSurfaceColor());
      this.contrastEl.textContent = `${ratio.toFixed(2)}:1`;
    }
  }
}

export class FileDropZone {
  constructor(rootEl, { onNotify } = {}) {
    this.zone = rootEl.querySelector('.dropzone');
    this.fileInput = rootEl.querySelector('input[type="file"]');
    this.simBtn = rootEl.querySelector('[data-simulate-file]');
    this.listEl = rootEl.querySelector('.file-list');
    this.onNotify = onNotify || (() => {});
    this.allowedExt = ['.pdf', '.xlsx', '.csv', '.png', '.docx'];
    this.maxBytes = 10 * 1024 * 1024;
    this.files = [];
    this.init();
  }

  init() {
    this.zone.addEventListener('click', () => this.fileInput?.click());
    this.zone.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.zone.setAttribute('data-dragover', 'true');
    });
    ['dragleave', 'drop'].forEach((ev) => {
      this.zone.addEventListener(ev, () => this.zone.setAttribute('data-dragover', 'false'));
    });
    this.zone.addEventListener('drop', (e) => {
      e.preventDefault();
      if (e.dataTransfer?.files?.length) this.ingest(Array.from(e.dataTransfer.files));
    });
    this.fileInput?.addEventListener('change', () => {
      if (this.fileInput.files?.length) this.ingest(Array.from(this.fileInput.files));
      this.fileInput.value = '';
    });
    this.simBtn?.addEventListener('click', () => {
      this.addEntry({ name: `propuesta-q4-${this.files.length + 1}.pdf`, size: 1840 * 1024 });
    });
  }

  ingest(list) {
    list.forEach((file) => {
      const lower = file.name.toLowerCase();
      if (!this.allowedExt.some((ext) => lower.endsWith(ext))) {
        this.onNotify(`Extensión no permitida: ${file.name}`, 'err');
        return;
      }
      if (file.size > this.maxBytes) {
        this.onNotify(`Archivo supera 10 MB: ${file.name}`, 'warn');
        return;
      }
      this.addEntry({ name: file.name, size: file.size });
    });
  }

  addEntry(meta) {
    const id = Date.now() + Math.floor(Math.random() * 100);
    const entry = { id, name: meta.name, sizeKb: Math.max(1, Math.round(meta.size / 1024)), progress: 0.15 };
    this.files.push(entry);
    this.render();
    const timer = setInterval(() => {
      entry.progress = Math.min(1, entry.progress + 0.25);
      const bar = this.listEl.querySelector(`[data-file-bar="${id}"]`);
      const pct = this.listEl.querySelector(`[data-file-pct="${id}"]`);
      if (bar) bar.style.transform = `scaleX(${entry.progress})`;
      if (pct) pct.textContent = `${Math.round(entry.progress * 100)}%`;
      if (entry.progress >= 1) clearInterval(timer);
    }, 180);
  }

  render() {
    this.listEl.innerHTML = this.files.map((f) => `
      <div class="file-item">
        <div class="file-item__top">
          <span class="mono" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(f.name)}</span>
          <span class="flex-row" style="gap:6px;flex-shrink:0">
            <span class="muted tnum" data-file-pct="${f.id}">${Math.round(f.progress * 100)}%</span>
            <button type="button" class="crm-chip__remove" data-rm-file="${f.id}" aria-label="Eliminar ${escapeHtml(f.name)}">×</button>
          </span>
        </div>
        <div class="file-item__track"><div class="file-item__bar" data-file-bar="${f.id}" style="transform:scaleX(${f.progress})"></div></div>
      </div>
    `).join('');

    this.listEl.querySelectorAll('[data-rm-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.rmFile);
        this.files = this.files.filter((x) => x.id !== id);
        this.render();
      });
    });
  }
}

function highlightMatch(text, query) {
  if (!query) return escapeHtml(text);
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return escapeHtml(text);
  return `${escapeHtml(text.slice(0, idx))}<strong>${escapeHtml(text.slice(idx, idx + query.length))}</strong>${escapeHtml(text.slice(idx + query.length))}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
