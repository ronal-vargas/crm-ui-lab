import { AutoGrowTextarea, SegmentedControl } from './controls-inputs.js';
import { Combobox } from './controls-pickers.js';

function getFocusable(container) {
  return Array.from(
    container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.hidden && el.offsetParent !== null);
}

export class ToastManager {
  constructor(viewportEl) {
    this.viewport = viewportEl;
  }

  show(message, tone = 'info', { undoLabel, onUndo, duration = 4200 } = {}) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('data-tone', tone);
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <span class="flex-row" style="gap:8px;flex-shrink:0">
        ${undoLabel ? `<button type="button" class="toast__undo">${escapeHtml(undoLabel)}</button>` : ''}
        <button type="button" class="crm-chip__remove" aria-label="Cerrar notificación">×</button>
      </span>
    `;
    this.viewport.appendChild(toast);
    requestAnimationFrame(() => toast.setAttribute('data-open', 'true'));

    let remaining = duration;
    let started = Date.now();
    let timer = null;

    const dismiss = () => {
      clearTimeout(timer);
      toast.setAttribute('data-open', 'false');
      setTimeout(() => toast.remove(), 220);
    };

    const startTimer = () => {
      started = Date.now();
      timer = setTimeout(dismiss, remaining);
    };

    const pauseTimer = () => {
      clearTimeout(timer);
      remaining = Math.max(400, remaining - (Date.now() - started));
    };

    toast.addEventListener('mouseenter', pauseTimer);
    toast.addEventListener('mouseleave', startTimer);
    toast.addEventListener('focusin', pauseTimer);
    toast.addEventListener('focusout', startTimer);

    toast.querySelector('.crm-chip__remove')?.addEventListener('click', dismiss);
    toast.querySelector('.toast__undo')?.addEventListener('click', () => {
      onUndo?.();
      dismiss();
    });

    startTimer();
  }
}

export class ContextMenu {
  constructor(menuEl, { onSelect } = {}) {
    this.menu = menuEl;
    this.onSelect = onSelect || (() => {});
    this.items = Array.from(menuEl.querySelectorAll('.context-menu__item'));
    this.isOpen = false;
    this.contextId = null;
    this.init();
  }

  init() {
    this.items.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.menuAction;
        const id = this.contextId;
        this.close();
        this.onSelect(action, id);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.items[(idx + 1) % this.items.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.items[(idx - 1 + this.items.length) % this.items.length]?.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.close();
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (this.isOpen && !this.menu.contains(e.target)) this.close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
  }

  open(anchorEl, contextId) {
    this.contextId = contextId;
    const r = anchorEl.getBoundingClientRect();
    const menuW = 200;
    const menuH = 170;
    let left = r.right - menuW;
    let originX = 'right';
    if (left < 10) {
      left = Math.max(10, r.left);
      originX = 'left';
    }
    let top = r.bottom + 6;
    let originY = 'top';
    if (top + menuH > window.innerHeight - 10) {
      top = Math.max(10, r.top - menuH - 6);
      originY = 'bottom';
    }
    this.menu.style.left = `${left}px`;
    this.menu.style.top = `${top}px`;
    this.menu.style.setProperty('--transform-origin', `${originY} ${originX}`);
    this.menu.setAttribute('data-open', 'true');
    this.isOpen = true;
    setTimeout(() => this.items[0]?.focus(), 30);
  }

  close() {
    this.isOpen = false;
    this.menu.setAttribute('data-open', 'false');
  }
}

export class MessageModal {
  constructor(backdropEl, { onSend, onNotify } = {}) {
    this.backdrop = backdropEl;
    this.panel = backdropEl.querySelector('.modal-panel');
    this.subjectInput = backdropEl.querySelector('#modalSubject');
    this.bodyInput = backdropEl.querySelector('#modalBody');
    this.counterEl = backdropEl.querySelector('#modalBodyCounter');
    this.unsavedBanner = backdropEl.querySelector('#modalUnsavedBanner');
    this.sendBtn = backdropEl.querySelector('#modalSendBtn');
    this.attachInput = backdropEl.querySelector('#modalAttachInput');
    this.attachLabel = backdropEl.querySelector('#modalAttachLabel');
    this.onSend = onSend || (() => {});
    this.onNotify = onNotify || (() => {});
    this.lastFocused = null;
    this.isOpen = false;
    this.channel = 'Email';

    this.combobox = new Combobox(backdropEl.querySelector('#modalRecipientsCombo'), {
      items: ['Grupo Andino', 'Solaris Tech', 'Norte Logística', 'Banco Meridiano', 'Clínica Aurora', 'Vega Retail'],
      multi: true,
      initialSelected: ['Grupo Andino'],
      idPrefix: 'modal-rcpt'
    });

    const segEl = backdropEl.querySelector('#modalChannelSeg');
    if (segEl) {
      this.seg = new SegmentedControl(segEl, { onChange: (val) => { this.channel = val; } });
    }

    if (this.bodyInput) {
      this.autogrow = new AutoGrowTextarea(this.bodyInput, this.counterEl, 400);
    }

    this.init();
  }

  init() {
    this.backdrop.querySelector('[data-modal-close]')?.addEventListener('click', () => this.requestClose());
    this.backdrop.querySelector('#modalKeepEditing')?.addEventListener('click', () => {
      this.unsavedBanner.hidden = true;
      this.bodyInput.focus();
    });
    this.backdrop.querySelector('#modalDiscard')?.addEventListener('click', () => this.forceClose());
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.requestClose();
    });

    this.attachInput?.addEventListener('change', () => {
      const f = this.attachInput.files?.[0];
      if (this.attachLabel) this.attachLabel.textContent = f ? f.name : 'Sin adjunto';
    });

    this.sendBtn?.addEventListener('click', () => this.submit());

    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.requestClose();
      } else if (e.key === 'Tab') {
        const focusable = getFocusable(this.panel);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  open(recipients = null) {
    this.lastFocused = document.activeElement;
    if (Array.isArray(recipients) && recipients.length) {
      this.combobox.setSelected(recipients);
    }
    this.unsavedBanner.hidden = true;
    this.backdrop.setAttribute('data-open', 'true');
    this.isOpen = true;
    setTimeout(() => this.subjectInput?.focus(), 60);
  }

  isDirty() {
    return (this.subjectInput?.value.trim().length > 0) || (this.bodyInput?.value.trim().length > 0);
  }

  requestClose() {
    if (this.isDirty()) {
      this.unsavedBanner.hidden = false;
      this.backdrop.querySelector('#modalKeepEditing')?.focus();
      return;
    }
    this.forceClose();
  }

  forceClose() {
    this.isOpen = false;
    this.unsavedBanner.hidden = true;
    this.backdrop.setAttribute('data-open', 'false');
    if (this.subjectInput) this.subjectInput.value = '';
    if (this.bodyInput) this.bodyInput.value = '';
    this.autogrow?.update();
    if (this.attachLabel) this.attachLabel.textContent = 'Sin adjunto';
    if (this.attachInput) this.attachInput.value = '';
    this.lastFocused?.focus?.();
  }

  submit() {
    const text = this.bodyInput?.value.trim();
    const subject = this.subjectInput?.value.trim() || 'Seguimiento comercial';
    const recipients = this.combobox.getSelected();
    if (!recipients.length) {
      this.onNotify('Añade al menos un destinatario.', 'warn');
      return;
    }
    if (!text) {
      this.onNotify('Escribe el contenido del mensaje.', 'warn');
      this.bodyInput?.focus();
      return;
    }
    this.sendBtn.setAttribute('aria-busy', 'true');
    this.sendBtn.setAttribute('aria-disabled', 'true');
    setTimeout(() => {
      this.sendBtn.setAttribute('aria-busy', 'false');
      this.sendBtn.setAttribute('data-state', 'done');
      this.onSend({ recipients, channel: this.channel, subject, text });
      setTimeout(() => {
        this.sendBtn.removeAttribute('data-state');
        this.sendBtn.removeAttribute('aria-disabled');
        this.forceClose();
      }, 650);
    }, 800);
  }
}

export class SlideOverDrawer {
  constructor(backdropEl, { onSave, onNotify } = {}) {
    this.backdrop = backdropEl;
    this.panel = backdropEl.querySelector('.drawer-panel');
    this.titleEl = backdropEl.querySelector('#drawerTitle');
    this.firstName = backdropEl.querySelector('#drFirstName');
    this.lastName = backdropEl.querySelector('#drLastName');
    this.account = backdropEl.querySelector('#drAccount');
    this.stage = backdropEl.querySelector('#drStage');
    this.amount = backdropEl.querySelector('#drAmount');
    this.notes = backdropEl.querySelector('#drNotes');
    this.unsavedBanner = backdropEl.querySelector('#drawerUnsavedBanner');
    this.onSave = onSave || (() => {});
    this.onNotify = onNotify || (() => {});
    this.isOpen = false;
    this.currentId = null;
    this.snapshot = '';
    this.lastFocused = null;
    this.init();
  }

  init() {
    this.backdrop.querySelector('[data-drawer-close]')?.addEventListener('click', () => this.requestClose());
    this.backdrop.querySelector('#drawerSaveBtn')?.addEventListener('click', () => this.save());
    this.backdrop.querySelector('#drawerKeepEditing')?.addEventListener('click', () => {
      this.unsavedBanner.hidden = true;
    });
    this.backdrop.querySelector('#drawerDiscard')?.addEventListener('click', () => this.forceClose());
    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.requestClose();
    });
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        this.requestClose();
      } else if (e.key === 'Tab') {
        const focusable = getFocusable(this.panel);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  takeSnapshot() {
    return JSON.stringify([this.firstName.value, this.lastName.value, this.account.value, this.stage.value, this.amount.value, this.notes.value]);
  }

  open(deal) {
    this.lastFocused = document.activeElement;
    this.currentId = deal.id;
    const parts = (deal.owner || 'Ronal Vargas').split(' ');
    this.titleEl.textContent = deal.account;
    this.firstName.value = parts[0] || '';
    this.lastName.value = parts.slice(1).join(' ') || '';
    this.account.value = deal.account;
    this.stage.value = deal.stage;
    this.amount.value = String(deal.amount);
    this.notes.value = deal.notes || '';
    this.snapshot = this.takeSnapshot();
    this.unsavedBanner.hidden = true;
    this.backdrop.setAttribute('data-open', 'true');
    this.isOpen = true;
    setTimeout(() => this.firstName.focus(), 100);
  }

  requestClose() {
    if (this.takeSnapshot() !== this.snapshot) {
      this.unsavedBanner.hidden = false;
      return;
    }
    this.forceClose();
  }

  forceClose() {
    this.isOpen = false;
    this.unsavedBanner.hidden = true;
    this.backdrop.setAttribute('data-open', 'false');
    this.lastFocused?.focus?.();
  }

  save() {
    const patch = {
      owner: `${this.firstName.value.trim()} ${this.lastName.value.trim()}`.trim() || 'Ronal Vargas',
      account: this.account.value.trim() || 'Cuenta',
      stage: this.stage.value,
      amount: Math.max(0, Number(this.amount.value) || 0),
      notes: this.notes.value.trim()
    };
    this.onSave(this.currentId, patch);
    this.forceClose();
  }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
