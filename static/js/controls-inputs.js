export class LateValidationInput {
  constructor(rootEl) {
    this.wrap = rootEl.querySelector('.crm-input-wrap');
    this.input = rootEl.querySelector('input');
    this.clearBtn = rootEl.querySelector('[data-clear]');
    this.errorEl = rootEl.querySelector('.crm-error');
    this.validEl = rootEl.querySelector('.crm-valid-note');
    this.hasError = false;
    this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    this.init();
  }

  init() {
    this.syncClear();
    this.input.addEventListener('input', () => {
      this.syncClear();
      if (this.hasError) {
        this.validate(true);
      }
    });
    this.input.addEventListener('blur', () => {
      if (this.input.value.trim().length > 0) {
        this.validate(false);
      } else {
        this.clearState();
      }
    });
    this.clearBtn?.addEventListener('click', () => {
      this.input.value = '';
      this.clearState();
      this.syncClear();
      this.input.focus();
    });
  }

  syncClear() {
    if (this.clearBtn) this.clearBtn.hidden = this.input.value.length === 0;
  }

  validate(rewardOnly) {
    const val = this.input.value.trim();
    if (!val) {
      this.clearState();
      return;
    }
    const ok = this.emailRegex.test(val);
    if (ok) {
      this.hasError = false;
      this.wrap.setAttribute('data-invalid', 'false');
      this.wrap.setAttribute('data-valid', 'true');
      this.input.setAttribute('aria-invalid', 'false');
      if (this.errorEl) this.errorEl.textContent = '';
      if (this.validEl) this.validEl.textContent = 'Correo corporativo válido.';
    } else if (!rewardOnly || this.hasError) {
      this.hasError = true;
      this.wrap.setAttribute('data-invalid', 'true');
      this.wrap.setAttribute('data-valid', 'false');
      this.input.setAttribute('aria-invalid', 'true');
      if (this.errorEl) this.errorEl.textContent = 'Introduce un correo válido (ej. ana@empresa.com).';
      if (this.validEl) this.validEl.textContent = '';
    }
  }

  clearState() {
    this.hasError = false;
    this.wrap.removeAttribute('data-invalid');
    this.wrap.removeAttribute('data-valid');
    this.input.removeAttribute('aria-invalid');
    if (this.errorEl) this.errorEl.textContent = '';
    if (this.validEl) this.validEl.textContent = '';
  }
}

export class MaskedCurrencyInput {
  constructor(rootEl) {
    this.select = rootEl.querySelector('[data-currency-select]');
    this.input = rootEl.querySelector('[data-currency-input]');
    this.output = rootEl.querySelector('[data-currency-preview]');
    this.init();
  }

  init() {
    const format = () => {
      const digits = this.input.value.replace(/[^\d]/g, '');
      if (!digits) {
        this.input.value = '';
        if (this.output) this.output.textContent = '0.00';
        return;
      }
      const num = Number(digits) / 100;
      const formatted = num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      this.input.value = formatted;
      if (this.output) this.output.textContent = `${this.select.value} ${formatted}`;
    };
    this.input.addEventListener('input', format);
    this.select.addEventListener('change', format);
    format();
  }
}

export class MaskedPhoneInput {
  constructor(rootEl) {
    this.select = rootEl.querySelector('[data-country-select]');
    this.input = rootEl.querySelector('[data-phone-input]');
    this.init();
  }

  init() {
    const apply = () => {
      const d = this.input.value.replace(/\D/g, '').slice(0, 10);
      let out = d;
      if (d.length > 6) out = `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
      else if (d.length > 3) out = `(${d.slice(0, 3)}) ${d.slice(3)}`;
      else if (d.length > 0) out = `(${d}`;
      this.input.value = out;
    };
    this.input.addEventListener('input', apply);
    this.select.addEventListener('change', apply);
    apply();
  }
}

export class CredentialInput {
  constructor(rootEl, { onNotify } = {}) {
    this.input = rootEl.querySelector('input');
    this.toggleBtn = rootEl.querySelector('[data-toggle-vis]');
    this.copyBtn = rootEl.querySelector('[data-copy-token]');
    this.bars = Array.from(rootEl.querySelectorAll('.entropy-bar'));
    this.label = rootEl.querySelector('[data-entropy-label]');
    this.onNotify = onNotify || (() => {});
    this.init();
  }

  init() {
    this.toggleBtn?.addEventListener('click', () => {
      const show = this.input.type === 'password';
      this.input.type = show ? 'text' : 'password';
      this.toggleBtn.setAttribute('aria-pressed', String(show));
      this.toggleBtn.setAttribute('aria-label', show ? 'Ocultar token' : 'Mostrar token');
    });

    this.copyBtn?.addEventListener('click', async () => {
      const prev = this.copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(this.input.value);
      } catch {
        /* fallback silently */
      }
      this.copyBtn.textContent = '✓';
      this.onNotify('API Token copiado', 'ok');
      setTimeout(() => { this.copyBtn.textContent = prev; }, 1400);
    });

    this.input.addEventListener('input', () => this.updateEntropy());
    this.updateEntropy();
  }

  updateEntropy() {
    const v = this.input.value;
    let score = 0;
    if (v.length >= 8) score += 1;
    if (v.length >= 16) score += 1;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score += 1;
    if (/\d/.test(v) && /[^a-zA-Z0-9]/.test(v)) score += 1;
    const levels = [
      { tone: 'err', text: 'Muy débil' },
      { tone: 'err', text: 'Débil' },
      { tone: 'warn', text: 'Moderada' },
      { tone: 'info', text: 'Fuerte' },
      { tone: 'ok', text: 'Óptima' }
    ];
    const meta = levels[Math.min(score, 4)];
    this.bars.forEach((bar, idx) => {
      if (idx < score) bar.setAttribute('data-tone', meta.tone);
      else bar.removeAttribute('data-tone');
    });
    if (this.label) this.label.textContent = v ? meta.text : 'Vacío';
  }
}

export class GlobalShortcutSearch {
  constructor(inputEl, { onSearch, onBeforeFocus, statusEl } = {}) {
    this.input = inputEl;
    this.onSearch = onSearch || (() => 0);
    this.onBeforeFocus = onBeforeFocus || (() => {});
    this.statusEl = statusEl;
    this.wrap = inputEl?.closest('.crm-input-wrap') || null;
    this.kbdEl = this.wrap?.querySelector('kbd') || null;
    this.topbarKbdEl = document.getElementById('topbarSearchKbd');
    this.clearBtn = this.wrap?.querySelector('[data-search-clear]') || null;
    if (this.input) this.init();
  }

  init() {
    const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || '');
    const label = isMac ? '⌘K' : 'Ctrl K';
    if (this.kbdEl) this.kbdEl.textContent = label;
    if (this.topbarKbdEl) this.topbarKbdEl.textContent = label;

    document.addEventListener('keydown', (e) => {
      const key = typeof e.key === 'string' ? e.key : '';
      if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'k') {
        e.preventDefault();
        this.focusSearch();
      } else if (key === 'Escape') {
        if (document.activeElement === this.input) {
          e.preventDefault();
          this.clear({ focus: false });
          this.input.blur();
        } else if (
          this.input.value.length > 0 &&
          document.activeElement === document.body &&
          !document.querySelector('.overlay-backdrop[data-open="true"], .context-menu[data-open="true"]')
        ) {
          this.clear({ focus: false });
        }
      }
    });

    this.input.addEventListener('input', () => this.applyQuery(this.input.value));
    this.input.addEventListener('search', () => this.applyQuery(this.input.value));
    this.clearBtn?.addEventListener('click', () => this.clear({ focus: true }));
  }

  focusSearch() {
    this.onBeforeFocus();
    document.documentElement.setAttribute('data-input-mode', 'keyboard');
    this.input.closest('.lab-card')?.scrollIntoView({ block: 'nearest' });
    this.input.focus({ preventScroll: true });
    this.input.select();
  }

  applyQuery(rawValue) {
    const raw = String(rawValue || '');
    const trimmed = raw.trim();
    if (this.clearBtn) this.clearBtn.hidden = raw.length === 0;
    const matched = this.onSearch(trimmed);

    if (this.wrap) {
      if (trimmed.length > 0 && matched === 0) {
        this.wrap.setAttribute('data-warn', 'true');
      } else {
        this.wrap.removeAttribute('data-warn');
      }
    }

    if (this.statusEl && typeof matched === 'number') {
      if (!trimmed) this.statusEl.textContent = `${matched} activos`;
      else if (matched === 0) this.statusEl.textContent = '0 coincidencias';
      else if (matched === 1) this.statusEl.textContent = '1 coincidencia';
      else this.statusEl.textContent = `${matched} coincidencias`;
    }
    return matched;
  }

  clear({ focus = false } = {}) {
    this.input.value = '';
    this.applyQuery('');
    if (focus) this.input.focus({ preventScroll: true });
  }
}

export class Stepper {
  constructor(rootEl, { min = 0, max = 20, step = 1, value = 2, onChange } = {}) {
    this.root = rootEl;
    this.min = min;
    this.max = max;
    this.step = step;
    this.value = value;
    this.onChange = onChange || (() => {});
    this.decBtn = rootEl.querySelector('[data-step-dec]');
    this.incBtn = rootEl.querySelector('[data-step-inc]');
    this.input = rootEl.querySelector('.crm-stepper__input');
    this.timer = null;
    this.delay = 350;
    this.init();
  }

  init() {
    const bindHold = (btn, dir) => {
      btn.addEventListener('pointerdown', (e) => {
        if (btn.getAttribute('aria-disabled') === 'true') return;
        e.preventDefault();
        this.adjust(dir);
        this.delay = 350;
        const tick = () => {
          this.adjust(dir);
          this.delay = this.delay > 90 ? 90 : 45;
          this.timer = setTimeout(tick, this.delay);
        };
        this.timer = setTimeout(tick, this.delay);
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
        btn.addEventListener(ev, () => this.stopHold());
      });
      btn.addEventListener('click', (e) => {
        if (e.detail === 0) this.adjust(dir);
      });
    };

    bindHold(this.decBtn, -1);
    bindHold(this.incBtn, 1);

    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); this.adjust(1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); this.adjust(-1); }
    });

    this.input.addEventListener('change', () => {
      const parsed = Number(this.input.value);
      this.setValue(Number.isFinite(parsed) ? parsed : this.value);
    });

    this.render();
  }

  setStep(newStep) {
    this.step = Math.max(1, Number(newStep) || 1);
  }

  stopHold() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  adjust(dir) {
    this.setValue(this.value + dir * this.step);
  }

  setValue(next) {
    const clamped = Math.min(this.max, Math.max(this.min, Math.round(next)));
    this.value = clamped;
    this.render();
    this.onChange(this.value);
  }

  render() {
    this.input.value = String(this.value);
    this.decBtn.setAttribute('aria-disabled', String(this.value <= this.min));
    this.incBtn.setAttribute('aria-disabled', String(this.value >= this.max));
  }
}

export class RangeSlider {
  constructor(rootEl, { min = 0, max = 100, step = 1, values = [65], format = (v) => `${v}%`, onChange } = {}) {
    this.root = rootEl;
    this.min = min;
    this.max = max;
    this.step = step;
    this.values = [...values];
    this.format = format;
    this.onChange = onChange || (() => {});
    this.track = rootEl.querySelector('.crm-slider__track');
    this.fill = rootEl.querySelector('.crm-slider__fill');
    this.thumbs = Array.from(rootEl.querySelectorAll('.crm-slider__thumb'));
    this.bubbles = this.thumbs.map((t) => t.querySelector('.crm-slider__bubble'));
    this.activeIdx = -1;
    this.init();
  }

  init() {
    this.thumbs.forEach((thumb, idx) => {
      thumb.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.activeIdx = idx;
        thumb.focus();
        thumb.setPointerCapture(e.pointerId);
        this.updateFromClientX(e.clientX, idx);
      });
      thumb.addEventListener('pointermove', (e) => {
        if (this.activeIdx !== idx) return;
        this.updateFromClientX(e.clientX, idx);
      });
      thumb.addEventListener('pointerup', () => { this.activeIdx = -1; });
      thumb.addEventListener('pointercancel', () => { this.activeIdx = -1; });
      thumb.addEventListener('keydown', (e) => {
        const big = this.step * 10;
        let next = this.values[idx];
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next += this.step;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next -= this.step;
        else if (e.key === 'PageUp') next += big;
        else if (e.key === 'PageDown') next -= big;
        else if (e.key === 'Home') next = this.min;
        else if (e.key === 'End') next = this.max;
        else return;
        e.preventDefault();
        this.setIndexValue(idx, next);
      });
    });

    this.track.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('crm-slider__thumb')) return;
      const ratio = this.ratioFromClientX(e.clientX);
      const val = this.min + ratio * (this.max - this.min);
      let idx = 0;
      if (this.values.length === 2) {
        idx = Math.abs(val - this.values[0]) <= Math.abs(val - this.values[1]) ? 0 : 1;
      }
      this.setIndexValue(idx, val);
    });

    this.render();
  }

  ratioFromClientX(x) {
    const r = this.track.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / Math.max(1, r.width)));
  }

  updateFromClientX(x, idx) {
    const val = this.min + this.ratioFromClientX(x) * (this.max - this.min);
    this.setIndexValue(idx, val);
  }

  setIndexValue(idx, raw) {
    let val = Math.round(raw / this.step) * this.step;
    val = Math.min(this.max, Math.max(this.min, val));
    if (this.values.length === 2) {
      if (idx === 0) val = Math.min(val, this.values[1] - this.step);
      else val = Math.max(val, this.values[0] + this.step);
    }
    this.values[idx] = val;
    this.render();
    this.onChange([...this.values]);
  }

  render() {
    const span = Math.max(1, this.max - this.min);
    if (this.values.length === 1) {
      const pct = (this.values[0] - this.min) / span;
      this.fill.style.transform = `translateX(0) scaleX(${pct})`;
      this.thumbs[0].style.left = `${pct * 100}%`;
      this.thumbs[0].setAttribute('aria-valuenow', String(this.values[0]));
      this.thumbs[0].setAttribute('aria-valuetext', this.format(this.values[0]));
      if (this.bubbles[0]) this.bubbles[0].textContent = this.format(this.values[0]);
    } else {
      const p0 = (this.values[0] - this.min) / span;
      const p1 = (this.values[1] - this.min) / span;
      this.fill.style.transform = `translateX(${p0 * 100}%) scaleX(${Math.max(0, p1 - p0)})`;
      this.thumbs.forEach((thumb, i) => {
        const pct = (this.values[i] - this.min) / span;
        thumb.style.left = `${pct * 100}%`;
        thumb.setAttribute('aria-valuenow', String(this.values[i]));
        thumb.setAttribute('aria-valuetext', this.format(this.values[i]));
        if (this.bubbles[i]) this.bubbles[i].textContent = this.format(this.values[i]);
      });
    }
  }
}

export class AutoGrowTextarea {
  constructor(textareaEl, counterEl, max = 240) {
    this.el = textareaEl;
    this.counter = counterEl;
    this.max = max;
    this.init();
  }

  init() {
    this.el.setAttribute('maxlength', String(this.max));
    const update = () => {
      this.el.style.height = 'auto';
      this.el.style.height = `${Math.min(220, Math.max(70, this.el.scrollHeight))}px`;
      if (this.counter) {
        const len = this.el.value.length;
        this.counter.textContent = `${len} / ${this.max}`;
        if (len >= this.max) {
          this.counter.setAttribute('data-tone', 'err');
          this.el.setAttribute('data-invalid', 'true');
          this.el.removeAttribute('data-warn');
        } else if (len >= this.max * 0.8) {
          this.counter.setAttribute('data-tone', 'warn');
          this.el.setAttribute('data-warn', 'true');
          this.el.removeAttribute('data-invalid');
        } else {
          this.counter.removeAttribute('data-tone');
          this.el.removeAttribute('data-warn');
          this.el.removeAttribute('data-invalid');
        }
      }
    };
    this.el.addEventListener('input', update);
    this.update = update;
    update();
  }
}

export class SwitchToggle {
  constructor(buttonEl, { onChange } = {}) {
    this.btn = buttonEl;
    this.onChange = onChange || (() => {});
    this.btn.addEventListener('click', () => {
      if (this.btn.getAttribute('aria-disabled') === 'true') return;
      const next = this.btn.getAttribute('aria-checked') !== 'true';
      this.btn.setAttribute('aria-checked', String(next));
      this.onChange(next);
    });
  }
}

export class TriStateCheckbox {
  constructor(rootEl, { onChange } = {}) {
    this.master = rootEl.querySelector('[data-check-master]');
    this.items = Array.from(rootEl.querySelectorAll('[data-check-item]'));
    this.statusEl = rootEl.querySelector('[data-check-status]');
    this.onChange = onChange || (() => {});
    this.init();
  }

  init() {
    this.master?.addEventListener('click', () => {
      const checkedCount = this.items.filter((i) => i.getAttribute('aria-checked') === 'true').length;
      const next = checkedCount < this.items.length;
      this.items.forEach((i) => i.setAttribute('aria-checked', String(next)));
      this.sync();
    });

    this.items.forEach((item) => {
      item.addEventListener('click', () => {
        const next = item.getAttribute('aria-checked') !== 'true';
        item.setAttribute('aria-checked', String(next));
        this.sync();
      });
    });

    this.sync();
  }

  sync() {
    const count = this.items.filter((i) => i.getAttribute('aria-checked') === 'true').length;
    if (this.master) {
      if (count === 0) this.master.setAttribute('aria-checked', 'false');
      else if (count === this.items.length) this.master.setAttribute('aria-checked', 'true');
      else this.master.setAttribute('aria-checked', 'mixed');
    }
    if (this.statusEl) {
      this.statusEl.textContent = `${count} de ${this.items.length} seleccionadas`;
    }
    this.onChange(count);
  }
}

export class RadioPills {
  constructor(groupEl, { onChange } = {}) {
    this.group = groupEl;
    this.buttons = Array.from(groupEl.querySelectorAll('[role="radio"]'));
    this.onChange = onChange || (() => {});
    this.init();
  }

  init() {
    this.buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => this.select(idx));
      btn.addEventListener('keydown', (e) => {
        let next = idx;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % this.buttons.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + this.buttons.length) % this.buttons.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = this.buttons.length - 1;
        else return;
        e.preventDefault();
        this.select(next);
        this.buttons[next].focus();
      });
    });
  }

  select(idx) {
    this.buttons.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-checked', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });
    const val = this.buttons[idx]?.getAttribute('data-value') ?? this.buttons[idx]?.textContent.trim();
    this.onChange(val, idx);
  }
}

export class SegmentedControl {
  constructor(groupEl, { onChange } = {}) {
    this.group = groupEl;
    this.buttons = Array.from(groupEl.querySelectorAll('[role="radio"]'));
    this.onChange = onChange || (() => {});
    this.group.style.setProperty('--seg-count', String(this.buttons.length));
    const initial = Math.max(0, this.buttons.findIndex((b) => b.getAttribute('aria-checked') === 'true'));
    this.select(initial, true);

    this.buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => this.select(idx, false));
      btn.addEventListener('keydown', (e) => {
        let next = idx;
        if (e.key === 'ArrowRight') next = (idx + 1) % this.buttons.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + this.buttons.length) % this.buttons.length;
        else return;
        e.preventDefault();
        this.select(next, false);
        this.buttons[next].focus();
      });
    });
  }

  select(idx, silent) {
    this.group.style.setProperty('--seg-idx', String(idx));
    this.buttons.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-checked', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });
    this.value = this.buttons[idx]?.getAttribute('data-value') ?? this.buttons[idx]?.textContent.trim();
    if (!silent) this.onChange(this.value, idx);
  }
}

export class ClassicRadioGroup extends RadioPills {}

export class MultiFilterPills {
  constructor(rootEl, { onChange } = {}) {
    this.buttons = Array.from(rootEl.querySelectorAll('.filter-pill'));
    this.counter = rootEl.querySelector('[data-filter-count]');
    this.clearBtn = rootEl.querySelector('[data-filter-clear]');
    this.onChange = onChange || (() => {});
    this.init();
  }

  init() {
    this.buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(next));
        this.sync();
      });
    });
    this.clearBtn?.addEventListener('click', () => {
      this.buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      this.sync();
    });
    this.sync();
  }

  sync() {
    const active = this.buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.value);
    if (this.counter) this.counter.textContent = `${active.length} activos`;
    this.onChange(active);
  }
}

export class DynamicChips {
  constructor(rootEl, { initial = [] } = {}) {
    this.listEl = rootEl.querySelector('.chips-wrap');
    this.form = rootEl.querySelector('.chip-add-form');
    this.input = rootEl.querySelector('.chip-add-input');
    this.palette = ['#2563EB', '#0D9488', '#D97706', '#7C3AED', '#DB2777', '#C7F000'];
    this.chips = [...initial];
    this.init();
  }

  init() {
    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = this.input.value.trim();
      if (!label) return;
      if (!this.chips.some((c) => c.label.toLowerCase() === label.toLowerCase())) {
        this.chips.push({ label, color: this.palette[this.chips.length % this.palette.length] });
        this.render();
      }
      this.input.value = '';
    });
    this.render();
  }

  remove(index) {
    this.chips.splice(index, 1);
    this.render();
  }

  render() {
    this.listEl.innerHTML = this.chips.map((c, idx) => `
      <span class="crm-chip" tabindex="0" data-chip-idx="${idx}">
        <span class="status-dot" style="background:${c.color}"></span>
        <span>${escapeHtml(c.label)}</span>
        <button type="button" class="crm-chip__remove" data-chip-rm="${idx}" aria-label="Quitar ${escapeHtml(c.label)}">×</button>
      </span>
    `).join('');

    this.listEl.querySelectorAll('[data-chip-rm]').forEach((btn) => {
      btn.addEventListener('click', () => this.remove(Number(btn.dataset.chipRm)));
    });
    this.listEl.querySelectorAll('[data-chip-idx]').forEach((chip) => {
      chip.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          this.remove(Number(chip.dataset.chipIdx));
        }
      });
    });
  }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
