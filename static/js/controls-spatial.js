export class AiCommandOrbBar {
  constructor(rootEl, { onApplyProfile, onToggleGlass, onExportCss, onOpenMessages, onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.form = rootEl.querySelector('[data-orb-form]');
    this.input = rootEl.querySelector('[data-orb-input]');
    this.clearBtn = rootEl.querySelector('[data-orb-clear]');
    this.resultEl = rootEl.querySelector('[data-orb-result]');
    this.resultTitle = rootEl.querySelector('[data-orb-result-title]');
    this.resultSub = rootEl.querySelector('[data-orb-result-sub]');
    this.resultActionBtn = rootEl.querySelector('[data-orb-result-action]');
    this.lastAction = null;

    this.onApplyProfile = onApplyProfile || (() => {});
    this.onToggleGlass = onToggleGlass || (() => {});
    this.onExportCss = onExportCss || (() => {});
    this.onOpenMessages = onOpenMessages || (() => {});
    this.onNotify = onNotify || (() => {});

    this.bind();
  }

  bind() {
    this.input?.addEventListener('input', () => {
      if (this.clearBtn) this.clearBtn.hidden = !this.input.value.trim();
    });

    this.clearBtn?.addEventListener('click', () => {
      this.input.value = '';
      this.clearBtn.hidden = true;
      if (this.resultEl) this.resultEl.hidden = true;
      this.input.focus();
    });

    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.execute(this.input.value);
    });

    this.root.querySelectorAll('[data-orb-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-orb-prompt') || '';
        this.input.value = q;
        if (this.clearBtn) this.clearBtn.hidden = !q;
        this.execute(q);
      });
    });

    this.resultActionBtn?.addEventListener('click', () => {
      if (typeof this.lastAction === 'function') this.lastAction();
    });
  }

  execute(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q) {
      this.showResult('Escribe o elige una orden rápida', 'Ej.: "Skin Vertix", "Modo cristal", "Exportar CSS" o "Abrir demo".', null, null);
      return;
    }
    const norm = q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    if (norm.includes('vertix')) {
      this.onApplyProfile('vertix-glass');
      this.showResult('Skin Vertix Spatial Glass aplicado', 'Cristal multicapa + escena Sunlit + acento esmeralda AA.', 'Abrir Demo ↗', () => {
        window.location.href = './spatial-dashboard.html';
      });
    } else if (norm.includes('refract')) {
      this.onApplyProfile('refract-dark');
      this.showResult('Skin Refract Liquid Dark aplicado', 'Cristal ahumado oscuro + escena Noir + coral #F2683F.', 'Abrir Demo ↗', () => {
        window.location.href = './spatial-dashboard.html';
      });
    } else if (norm.includes('limora')) {
      this.onApplyProfile('limora-olive');
      this.showResult('Skin Limora Olive & Lime aplicado', 'Editorial plano sin blur con alto contraste oliva y lima.', 'Exportar :root', () => {
        this.onExportCss();
      });
    } else if (norm.includes('folio')) {
      this.onApplyProfile('folio-paper');
      this.showResult('Skin Folio Warm Paper aplicado', 'Textura procedural de papel marfil y verde bosque.', 'Exportar :root', () => {
        this.onExportCss();
      });
    } else if (norm.includes('cristal') || norm.includes('glass')) {
      const turnOn = !norm.includes('desactiv') && !norm.includes('apag');
      this.onToggleGlass(turnOn);
      this.showResult(
        turnOn ? 'Modo cristal multicapa activado' : 'Modo cristal desactivado',
        'Aislamiento CSS isolation: isolate aplicado en chrome y tarjetas.',
        turnOn ? 'Apagar cristal' : 'Activar cristal',
        () => this.onToggleGlass(!turnOn)
      );
    } else if (norm.includes('export') || norm.includes('css') || norm.includes('root')) {
      this.onExportCss();
      this.showResult('Exportador :root CSS abierto', 'Copia los tokens activos para tu proyecto.', 'Reabrir :root', () => {
        this.onExportCss();
      });
    } else if (norm.includes('mensaje') || norm.includes('correo')) {
      this.onOpenMessages();
      this.showResult('Modal de Mensajes #31 abierto', 'Sincronizado con la bandeja del Glass Sidebar.', 'Abrir de nuevo', () => {
        this.onOpenMessages();
      });
    } else if (norm.includes('demo') || norm.includes('dashboard') || norm.includes('espacial')) {
      this.showResult('Vista Demo Espacial lista', '6 vistas interactivas con los tokens activos de ThemeStudio.', 'Ir a la Demo ↗', () => {
        window.location.href = './spatial-dashboard.html';
      });
      this.onNotify('Pulsa "Ir a la Demo ↗" para abrir el Dashboard Espacial completo.', 'info');
    } else {
      this.showResult(`Comando interpretado: "${q}"`, 'Prueba: "Skin Vertix", "Skin Refract", "Activar cristal", "Exportar CSS" o "Abrir demo".', 'Ver Demo ↗', () => {
        window.location.href = './spatial-dashboard.html';
      });
    }
  }

  showResult(title, sub, btnLabel, action) {
    if (!this.resultEl) return;
    if (this.resultTitle) this.resultTitle.textContent = title;
    if (this.resultSub) this.resultSub.textContent = sub;
    this.lastAction = action;
    if (this.resultActionBtn) {
      if (btnLabel && action) {
        this.resultActionBtn.textContent = btnLabel;
        this.resultActionBtn.hidden = false;
      } else {
        this.resultActionBtn.hidden = true;
      }
    }
    this.resultEl.hidden = false;
  }
}

export class RadialSpotlightKpis {
  constructor(rootEl, { onSelect } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.tiles = Array.from(rootEl.querySelectorAll('.spot-kpi'));
    this.readout = rootEl.querySelector('[data-spot-readout]');
    this.onSelect = onSelect || (() => {});
    this.activeIdx = Math.max(0, this.tiles.findIndex((t) => t.getAttribute('aria-checked') === 'true'));
    this.bind();
  }

  bind() {
    this.tiles.forEach((tile, idx) => {
      tile.addEventListener('pointerdown', (e) => {
        const r = tile.getBoundingClientRect();
        const x = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
        const y = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
        tile.style.setProperty('--spot-x', `${Math.round(x)}%`);
        tile.style.setProperty('--spot-y', `${Math.round(y)}%`);
      });

      tile.addEventListener('click', () => this.select(idx));

      tile.addEventListener('keydown', (e) => {
        const len = this.tiles.length;
        let next = idx;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % len;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + len) % len;
        else return;
        e.preventDefault();
        this.tiles[next].style.setProperty('--spot-x', '0%');
        this.tiles[next].style.setProperty('--spot-y', '0%');
        this.select(next);
        this.tiles[next].focus();
      });
    });
    this.select(this.activeIdx, true);
  }

  select(idx, silent = false) {
    this.activeIdx = idx;
    this.tiles.forEach((t, i) => {
      const on = i === idx;
      t.setAttribute('aria-checked', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    const active = this.tiles[idx];
    const label = active?.dataset.kpiLabel || '';
    const detail = active?.dataset.kpiDetail || '';
    if (this.readout) this.readout.textContent = `${label} · ${detail}`;
    if (!silent) this.onSelect({ index: idx, label, detail });
  }
}

export class HatchedCashFlowChart {
  constructor(rootEl, { series = null } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.plot = rootEl.querySelector('[data-cf-plot]');
    this.readout = rootEl.querySelector('[data-cf-readout]');
    this.btnKept = rootEl.querySelector('[data-cf-toggle="kept"]');
    this.btnSpent = rootEl.querySelector('[data-cf-toggle="spent"]');
    this.showKept = true;
    this.showSpent = true;
    this.series = series || [
      { m: 'Ene', kept: 28, spent: 18 },
      { m: 'Feb', kept: 32, spent: 21 },
      { m: 'Mar', kept: 26, spent: 19 },
      { m: 'Abr', kept: 39, spent: 24 },
      { m: 'May', kept: 44, spent: 22 },
      { m: 'Jun', kept: 36, spent: 26 },
      { m: 'Jul', kept: 42, spent: 25 },
      { m: 'Ago', kept: 48, spent: 27 },
      { m: 'Sep', kept: 41, spent: 23 },
      { m: 'Oct', kept: 52, spent: 29 },
      { m: 'Nov', kept: 46, spent: 24 },
      { m: 'Dic', kept: 56, spent: 28 }
    ];
    this.activeIdx = this.series.length - 1;
    this.bind();
    this.render();
  }

  bind() {
    this.btnKept?.addEventListener('click', () => {
      this.showKept = !this.showKept;
      if (!this.showKept && !this.showSpent) this.showSpent = true;
      this.syncLegendAndBars();
    });
    this.btnSpent?.addEventListener('click', () => {
      this.showSpent = !this.showSpent;
      if (!this.showKept && !this.showSpent) this.showKept = true;
      this.syncLegendAndBars();
    });
  }

  setSeries(nextSeries) {
    this.series = nextSeries;
    this.activeIdx = Math.min(this.activeIdx, this.series.length - 1);
    this.render();
  }

  render() {
    if (!this.plot) return;
    const maxTotal = Math.max(1, ...this.series.map((s) => s.kept + s.spent));
    this.plot.innerHTML = this.series.map((s, idx) => {
      const kh = Math.round((s.kept / maxTotal) * 100);
      const sh = Math.round((s.spent / maxTotal) * 100);
      return `
        <button type="button" class="cf-col" data-cf-idx="${idx}" data-active="${idx === this.activeIdx}" aria-label="${s.m}: retenido $${s.kept}k, gastado $${s.spent}k">
          <span class="cf-bars">
            <span class="cf-bar cf-bar--kept" data-series="kept" style="height:${kh}%" data-hidden="${!this.showKept}"></span>
            <span class="cf-bar cf-bar--spent" data-series="spent" style="height:${sh}%" data-hidden="${!this.showSpent}"></span>
          </span>
          <span class="cf-month">${s.m}</span>
        </button>
      `;
    }).join('');

    this.plot.querySelectorAll('[data-cf-idx]').forEach((col) => {
      const idx = Number(col.dataset.cfIdx);
      const activate = () => {
        this.activeIdx = idx;
        this.plot.setAttribute('data-hovering', 'true');
        this.plot.querySelectorAll('[data-cf-idx]').forEach((c, i) => {
          c.setAttribute('data-active', String(i === idx));
        });
        this.updateReadout();
      };
      col.addEventListener('mouseenter', activate);
      col.addEventListener('focus', activate);
      col.addEventListener('click', activate);
    });

    this.plot.addEventListener('mouseleave', () => {
      this.plot.setAttribute('data-hovering', 'false');
    });

    this.syncLegendAndBars();
  }

  syncLegendAndBars() {
    this.btnKept?.setAttribute('aria-pressed', String(this.showKept));
    this.btnSpent?.setAttribute('aria-pressed', String(this.showSpent));
    this.plot?.querySelectorAll('[data-series="kept"]').forEach((el) => {
      el.setAttribute('data-hidden', String(!this.showKept));
    });
    this.plot?.querySelectorAll('[data-series="spent"]').forEach((el) => {
      el.setAttribute('data-hidden', String(!this.showSpent));
    });
    this.updateReadout();
  }

  updateReadout() {
    if (!this.readout) return;
    const item = this.series[this.activeIdx];
    if (!item) return;
    const net = item.kept - item.spent;
    const sign = net >= 0 ? '+' : '−';
    this.readout.textContent = `${item.m}: Retenido $${item.kept}k · Gastado $${item.spent}k · Neto ${sign}$${Math.abs(net)}k`;
  }
}

export class SplitQuotaMeter {
  constructor(rootEl, { limit = 5500, pending = 880, settledPct = 58 } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.limit = limit;
    this.pending = pending;
    this.settledPct = settledPct;
    this.track = rootEl.querySelector('[data-split-track]');
    this.settledBar = rootEl.querySelector('[data-split-settled]');
    this.pendingBar = rootEl.querySelector('[data-split-pending]');
    this.slider = rootEl.querySelector('[data-split-range]');
    this.pctLabel = rootEl.querySelector('[data-split-pct]');
    this.stateBadge = rootEl.querySelector('[data-split-state]');
    this.detailLabel = rootEl.querySelector('[data-split-detail]');
    this.bind();
    this.update(this.settledPct);
  }

  bind() {
    this.slider?.addEventListener('input', () => {
      this.update(Number(this.slider.value));
    });
    this.root.querySelectorAll('[data-split-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.splitPreset);
        if (this.slider) this.slider.value = String(val);
        this.update(val);
      });
    });
  }

  update(totalPct) {
    const pct = Math.max(8, Math.min(100, Number(totalPct) || 58));
    const totalUsed = Math.round((this.limit * pct) / 100);
    const pendingShare = Math.min(this.pending, Math.round(totalUsed * 0.28));
    const settledVal = Math.max(0, totalUsed - pendingShare);
    const settledSharePct = Math.max(1, Math.round((settledVal / Math.max(1, totalUsed)) * 100));
    const pendingSharePct = Math.max(0, 100 - settledSharePct);

    let tone = 'ok';
    let label = 'En ritmo';
    if (pct >= 90) { tone = 'err'; label = 'Crítico'; }
    else if (pct >= 75) { tone = 'warn'; label = 'Precaución'; }

    this.track?.setAttribute('data-tone', tone);
    this.track?.setAttribute('aria-valuenow', String(pct));
    const fill = this.track?.querySelector('.split-meter__fill');
    if (fill) fill.style.transform = `scaleX(${pct / 100})`;
    if (this.settledBar) this.settledBar.style.flexGrow = String(settledSharePct);
    if (this.pendingBar) this.pendingBar.style.flexGrow = String(pendingSharePct);

    if (this.pctLabel) this.pctLabel.textContent = `${pct}%`;
    if (this.stateBadge) {
      this.stateBadge.className = `delta-pill ${tone}`;
      this.stateBadge.textContent = label;
    }
    if (this.detailLabel) {
      this.detailLabel.textContent = `$${settledVal.toLocaleString('en-US')} liquidado · $${pendingShare.toLocaleString('en-US')} pendiente · Límite $${this.limit.toLocaleString('en-US')}`;
    }
  }
}

export class CorporateCard3D {
  constructor(rootEl, { onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.card = rootEl.querySelector('.corp-card3d');
    this.flipBtn = rootEl.querySelector('[data-c3d-flip]');
    this.freezeBtn = rootEl.querySelector('[data-c3d-freeze]');
    this.revealBtn = rootEl.querySelector('[data-c3d-reveal]');
    this.numberEl = rootEl.querySelector('[data-c3d-number]');
    this.statusEl = rootEl.querySelector('[data-c3d-status]');
    this.onNotify = onNotify || (() => {});
    this.flipped = false;
    this.frozen = false;
    this.revealed = false;
    this.fullNumber = this.card?.dataset.fullNumber || '4532  8910  4421  6782';
    this.maskedNumber = this.card?.dataset.maskedNumber || '••••  ••••  ••••  6782';
    this.bind();
  }

  bind() {
    this.card?.addEventListener('click', () => this.toggleFlip());
    this.flipBtn?.addEventListener('click', () => this.toggleFlip());
    this.freezeBtn?.addEventListener('click', () => this.toggleFreeze());
    this.revealBtn?.addEventListener('click', () => this.toggleReveal());

    this.root.querySelectorAll('[data-c3d-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skin = btn.dataset.c3dSkin;
        this.card?.setAttribute('data-skin', skin);
        this.root.querySelectorAll('[data-c3d-skin]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
    });
  }

  toggleFlip() {
    this.flipped = !this.flipped;
    this.card?.setAttribute('data-flipped', String(this.flipped));
    this.flipBtn?.setAttribute('aria-pressed', String(this.flipped));
  }

  toggleFreeze() {
    this.frozen = !this.frozen;
    this.card?.setAttribute('data-frozen', String(this.frozen));
    this.freezeBtn?.setAttribute('aria-pressed', String(this.frozen));
    if (this.freezeBtn) this.freezeBtn.textContent = this.frozen ? 'Descongelar' : 'Congelar';
    if (this.statusEl) this.statusEl.textContent = this.frozen ? 'Congelada' : 'Activa';
    this.onNotify(this.frozen ? 'Tarjeta congelada con bloqueo temporal' : 'Tarjeta reactivada', this.frozen ? 'warn' : 'ok');
  }

  toggleReveal() {
    this.revealed = !this.revealed;
    this.revealBtn?.setAttribute('aria-pressed', String(this.revealed));
    if (this.numberEl) this.numberEl.textContent = this.revealed ? this.fullNumber : this.maskedNumber;
    if (this.revealBtn) this.revealBtn.textContent = this.revealed ? 'Ocultar Nº' : 'Mostrar Nº';
  }
}

export class SpatialFloatingDock {
  constructor(rootEl, { onAction, onNotify } = {}) {
    this.root = rootEl;
    if (!this.root) return;
    this.track = rootEl.querySelector('.spatial-dock__track');
    this.pill = rootEl.querySelector('.spatial-dock__pill');
    this.tabs = Array.from(rootEl.querySelectorAll('.spatial-dock__tab'));
    this.plusBtn = rootEl.querySelector('.spatial-dock__plus');
    this.menu = rootEl.querySelector('.spatial-dock__menu');
    this.statusEl = rootEl.querySelector('[data-dock-status]');
    this.onAction = onAction || (() => {});
    this.onNotify = onNotify || (() => {});
    this.activeIdx = Math.max(0, this.tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
    this.menuOpen = false;
    this.bind();
    this.setupObserver();
    requestAnimationFrame(() => this.movePill(true));
  }

  bind() {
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

    this.plusBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setMenuOpen(!this.menuOpen);
    });

    this.menu?.querySelectorAll('[data-dock-action]').forEach((item) => {
      item.addEventListener('click', () => {
        const action = item.dataset.dockAction;
        this.setMenuOpen(false);
        this.onAction(action);
      });
    });

    document.addEventListener('click', (e) => {
      if (this.menuOpen && !this.root.contains(e.target)) this.setMenuOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.menuOpen) this.setMenuOpen(false);
    });
  }

  setupObserver() {
    if (typeof ResizeObserver === 'undefined' || !this.track) return;
    this.ro = new ResizeObserver(() => this.movePill(true));
    this.ro.observe(this.track);
  }

  setMenuOpen(open) {
    this.menuOpen = Boolean(open);
    this.plusBtn?.setAttribute('aria-expanded', String(this.menuOpen));
    this.menu?.setAttribute('data-open', String(this.menuOpen));
  }

  select(idx, silent = false) {
    this.activeIdx = idx;
    this.tabs.forEach((t, i) => {
      const on = i === idx;
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    const label = this.tabs[idx]?.textContent?.trim() || '';
    if (this.statusEl) this.statusEl.textContent = `Vista activa: ${label}`;
    this.movePill(false);
    if (!silent) this.onNotify(`Dock → ${label}`, 'info');
  }

  movePill(instant = false) {
    const tab = this.tabs[this.activeIdx];
    if (!tab || !this.pill) return;
    if (instant) this.pill.style.transition = 'none';
    this.pill.style.width = `${tab.offsetWidth}px`;
    this.pill.style.transform = `translate3d(${tab.offsetLeft}px, 0, 0)`;
    if (instant) {
      requestAnimationFrame(() => {
        if (this.pill) this.pill.style.transition = '';
      });
    }
  }
}
