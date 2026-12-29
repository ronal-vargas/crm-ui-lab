import { PRESET_PROFILES, hexToRgb, relativeLuminance } from './theme-studio.js';
import {
  RadialSpotlightKpis,
  HatchedCashFlowChart,
  SplitQuotaMeter
} from './controls-spatial.js';
import { ToastManager } from './controls-overlays.js';
import { CrmSchedulePlanner } from './controls-tactile-schedule.js';

const THEME_STORAGE_KEY = 'crm_ui_lab_theme_v1';
const RATES = {
  USD: { symbol: '$', rate: 1, label: 'Dólar US' },
  EUR: { symbol: '€', rate: 0.92, label: 'Euro' },
  GBP: { symbol: '£', rate: 0.79, label: 'Libra' },
  MXN: { symbol: 'MX$', rate: 19.6, label: 'Peso MX' }
};
const ACCENTS = [
  { id: 'emerald', label: 'Esmeralda', hex: '#0F7B6C' },
  { id: 'ember', label: 'Terracota', hex: '#D94E22' },
  { id: 'amber', label: 'Ámbar', hex: '#B46E04' },
  { id: 'violet', label: 'Violeta', hex: '#6D3FD1' },
  { id: 'rose', label: 'Rosa', hex: '#C42B61' }
];
const QUICK_CONTACTS = [
  { id: 'st', name: 'Solaris Tech', initials: 'ST' },
  { id: 'ga', name: 'Grupo Andino', initials: 'GA' },
  { id: 'bm', name: 'Banco Meridiano', initials: 'BM' },
  { id: 'nl', name: 'Norte Logística', initials: 'NL' }
];
const FONT_STACKS = {
  Inter: "'Inter', system-ui, sans-serif",
  Montserrat: "'Montserrat', 'Inter', system-ui, sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  'DM Sans': "'DM Sans', 'Inter', system-ui, sans-serif",
  'Space Grotesk': "'Space Grotesk', 'Inter', system-ui, sans-serif",
  Outfit: "'Outfit', 'Inter', system-ui, sans-serif",
  'IBM Plex Sans': "'IBM Plex Sans', 'Inter', system-ui, sans-serif",
  'JetBrains Mono': "'JetBrains Mono', ui-monospace, monospace"
};

const VIEW_META = {
  overview: { title: 'Resumen Espacial', sub: 'Estado consolidado de cuentas, cash-flow y operaciones CRM en vivo.' },
  activity: { title: 'Actividad & Ledger', sub: 'Registro completo con filtrado, selección masiva y exportación CSV.' },
  cards: { title: 'Tarjetas & Límites', sub: 'Gestiona tus tarjetas 3D, congelamiento temporal y límites mensuales.' },
  invoices: { title: 'Pipeline & Facturas', sub: 'Emite, revisa y liquida facturas con vista previa de documento.' },
  schedule: { title: 'Agenda & Recordatorios', sub: 'Calendario por meses, días y horas para citas, llamadas y cierres CRM.' },
  reports: { title: 'Reportes Analíticos', sub: 'Comparativa de ingresos vs gastos y distribución por categoría.' },
  settings: { title: 'Apariencia & Skins', sub: 'Cambia entre las 9 pieles de CRM UI Lab sincronizadas con el catálogo.' }
};

function esc(v) {
  return String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function catmullRomPath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

class SpatialDemoApp {
  constructor() {
    this.toasts = new ToastManager(document.getElementById('spToastViewport'));
    this.state = {
      view: 'overview',
      currency: 'USD',
      balanceUsd: 689372.0,
      monthlyLimitUsd: 5500,
      spentUsd: 3190,
      pendingUsd: 880,
      search: '',
      statusFilter: 'ALL',
      sortCol: 'date',
      sortDir: 'desc',
      selectedIds: new Set(),
      selectedCardId: 'c1',
      selectedInvoiceId: 'INV-204',
      reportPeriod: 'year',
      activeWalletMenu: null,
      profileId: 'vertix-glass',
      accentId: 'emerald',
      glassCards: true,
      scene: 'sunlit',
      density: 'standard',
      wallets: [
        { code: 'USD', balance: 482150, limit: '$150k / mes', active: true },
        { code: 'EUR', balance: 112400, limit: '€80k / mes', active: true },
        { code: 'GBP', balance: 48200, limit: '£40k / mes', active: false },
        { code: 'MXN', balance: 615000, limit: 'MX$900k / mes', active: true }
      ],
      cards: [
        { id: 'c1', label: 'Operaciones', skin: 'emerald', masked: '••••  ••••  ••••  6782', full: '4532  8910  4421  6782', exp: '09/29', cvv: '611', frozen: false, flipped: false, revealed: false, online: true, intl: true, atm: false },
        { id: 'c2', label: 'Viajes & SaaS', skin: 'onyx', masked: '••••  ••••  ••••  4356', full: '5412  7530  9011  4356', exp: '03/28', cvv: '208', frozen: false, flipped: false, revealed: false, online: true, intl: true, atm: true }
      ],
      ledger: [
        { id: 'OP-108', activity: 'Renovación Enterprise · Grupo Andino', amount: 42800, type: 'in', status: 'Completado', date: '2026-12-29', category: 'Clientes' },
        { id: 'OP-107', activity: 'Suscripción Cloud Infraestructura', amount: 3420, type: 'out', status: 'Completado', date: '2026-12-28', category: 'Software' },
        { id: 'OP-106', activity: 'Licencias Anuales · Solaris Tech', amount: 28500, type: 'in', status: 'Pendiente', date: '2026-12-27', category: 'Clientes' },
        { id: 'OP-105', activity: 'Hotel Ejecutivo Lisboa', amount: 1240, type: 'out', status: 'En curso', date: '2026-12-26', category: 'Viajes' },
        { id: 'OP-104', activity: 'Liquidación · Banco Meridiano', amount: 64000, type: 'in', status: 'Completado', date: '2026-12-24', category: 'Clientes' },
        { id: 'OP-103', activity: 'Campaña Demand Gen Q4', amount: 4850, type: 'out', status: 'Completado', date: '2026-12-22', category: 'Marketing' }
      ],
      invoices: [
        { id: 'INV-204', client: 'Grupo Andino', issued: '2026-12-18', due: '2027-01-17', status: 'paid', items: [{ desc: 'Licencias CRM Enterprise (40 plazas)', qty: 1, price: 34000 }, { desc: 'Implementación y SLA prioritario', qty: 1, price: 8800 }] },
        { id: 'INV-205', client: 'Solaris Tech', issued: '2026-12-21', due: '2027-01-20', status: 'pending', items: [{ desc: 'Plan Anual Suite Comercial', qty: 1, price: 24500 }, { desc: 'Migración de datos históricos', qty: 1, price: 4000 }] },
        { id: 'INV-206', client: 'Norte Logística', issued: '2026-12-26', due: '2027-01-25', status: 'pending', items: [{ desc: 'Módulo de analítica espacial', qty: 1, price: 14200 }, { desc: 'Capacitación equipo ventas', qty: 1, price: 5000 }] }
      ],
      notifications: [
        { id: 1, title: 'Pago recibido · Grupo Andino', sub: '+$42,800.00 en billetera USD', time: '2m', unread: true },
        { id: 2, title: 'Factura INV-205 pendiente', sub: 'Solaris Tech · vence en 22 días', time: '1h', unread: true },
        { id: 3, title: 'Tarjeta •••• 6782 usada en Cloud', sub: '$3,420.00 autorizado', time: '4h', unread: false }
      ],
      sparkBase: [612, 618, 615, 624, 629, 627, 634, 638, 633, 641, 645, 642, 649, 653, 651, 656, 661, 659, 664, 668, 666, 672, 675, 671, 679, 682, 680, 685, 687, 689]
    };

    this.loadInitialTheme();
    this.initComponents();
    this.bindEvents();
    this.applyTheme();
    this.renderAll();
    this.setupObservers();
  }

  loadInitialTheme() {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.profileId && PRESET_PROFILES[parsed.profileId]) {
          this.state.profileId = parsed.profileId;
          this.state.glassCards = Boolean(parsed.glassCards);
          this.state.density = parsed.density === 'compact' ? 'compact' : 'standard';
          this.state.scene = parsed.bgConfig?.spatial?.scene || PRESET_PROFILES[parsed.profileId].bgConfig?.spatial?.scene || 'sunlit';
          return;
        }
      }
    } catch {
      /* ignore */
    }
    this.state.profileId = 'vertix-glass';
    this.state.glassCards = true;
    this.state.scene = 'sunlit';
  }

  persistTheme() {
    const profile = PRESET_PROFILES[this.state.profileId] || PRESET_PROFILES['vertix-glass'];
    const payload = {
      profileId: profile.id,
      density: this.state.density,
      radius: profile.radius,
      font: profile.font,
      glassCards: this.state.glassCards,
      background: profile.id === 'limora-olive' ? 'none' : 'spatial',
      bgConfig: {
        ...(profile.bgConfig || {}),
        spatial: { scene: this.state.scene, veil: this.state.scene === 'noir' ? 28 : 16, blur: 0 }
      },
      collapsed: false,
      tokens: { ...profile.tokens }
    };
    try { localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
    fetch('/api/profiles/active', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: profile.id })
    }).catch(() => {});
  }

  applyTheme(persist = false) {
    const p = PRESET_PROFILES[this.state.profileId] || PRESET_PROFILES['vertix-glass'];
    const root = document.documentElement;
    Object.entries(p.tokens).forEach(([k, v]) => root.style.setProperty(k, v));
    root.style.setProperty('--font-sans', FONT_STACKS[p.font] || FONT_STACKS.Inter);
    root.style.setProperty('--radius-base', `${p.radius}px`);
    const isLight = relativeLuminance(p.tokens['--bg-canvas']) > 0.42;
    root.setAttribute('data-canvas-tone', isLight ? 'light' : 'dark');
    root.setAttribute('data-profile', p.id);
    root.setAttribute('data-density', this.state.density);
    root.setAttribute('data-glass-cards', String(this.state.glassCards));
    root.setAttribute('data-spatial-scene', this.state.scene);
    root.setAttribute('data-active-bg', p.id === 'limora-olive' && !this.state.glassCards ? 'none' : 'spatial');
    root.setAttribute('data-sp-accent', this.state.accentId);

    const accentHex = ACCENTS.find((a) => a.id === this.state.accentId)?.hex || p.tokens['--accent-primary'];
    const rgb = hexToRgb(accentHex) || { r: 15, g: 123, b: 108 };
    root.style.setProperty('--accent-primary', accentHex);
    root.style.setProperty('--accent-fg', relativeLuminance(accentHex) > 0.35 ? '#0B0D12' : '#FFFFFF');
    root.style.setProperty('--accent-selection', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`);
    root.style.setProperty('--spatial-veil', this.state.scene === 'noir' ? '0.28' : '0.16');

    const bgLayer = document.getElementById('bgLayerSpatial');
    bgLayer?.setAttribute('data-active', String(!(p.id === 'limora-olive' && !this.state.glassCards)));

    if (persist) this.persistTheme();
    this.renderSettings();
  }

  fmtMoney(usd, decimals = 2) {
    const cfg = RATES[this.state.currency] || RATES.USD;
    const val = usd * cfg.rate;
    return `${cfg.symbol}${val.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }

  initComponents() {
    this.spotKpis = new RadialSpotlightKpis(document.getElementById('spSpotKpis'));
    this.cfChart = new HatchedCashFlowChart(document.getElementById('spCashFlow'));
    this.splitMeter = new SplitQuotaMeter(document.getElementById('spSplitMeter'), {
      limit: this.state.monthlyLimitUsd,
      pending: this.state.pendingUsd,
      settledPct: Math.round(((this.state.spentUsd + this.state.pendingUsd) / this.state.monthlyLimitUsd) * 100)
    });
    this.schedule = new CrmSchedulePlanner(document.getElementById('spScheduleMount'), {
      onNotify: (msg, tone, opts) => this.toasts.show(msg, tone, opts)
    });
  }

  setupObservers() {
    const railTrack = document.getElementById('spRailGroup');
    const dockTrack = document.getElementById('spDockTrack');
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => {
        this.moveRailIndicator(true);
        this.moveDockPill(true);
      });
      if (railTrack) this.ro.observe(railTrack);
      if (dockTrack) this.ro.observe(dockTrack);
    }
    requestAnimationFrame(() => {
      this.moveRailIndicator(true);
      this.moveDockPill(true);
    });
  }

  switchView(viewId) {
    if (!VIEW_META[viewId]) return;
    this.state.view = viewId;
    document.querySelectorAll('.sp-view').forEach((sec) => {
      sec.hidden = sec.dataset.view !== viewId;
    });
    document.querySelectorAll('[data-sp-nav]').forEach((btn) => {
      const on = btn.dataset.spNav === viewId;
      btn.setAttribute('aria-current', on ? 'page' : 'false');
      if (btn.classList.contains('spatial-dock__tab')) {
        btn.setAttribute('aria-selected', String(on));
        btn.setAttribute('tabindex', on ? '0' : '-1');
      }
    });
    const titleEl = document.getElementById('spPageTitle');
    const subEl = document.getElementById('spPageSub');
    if (titleEl) titleEl.textContent = VIEW_META[viewId].title;
    if (subEl) subEl.textContent = VIEW_META[viewId].sub;
    this.closeAllPopovers();
    this.moveRailIndicator(false);
    this.moveDockPill(false);
    if (viewId === 'reports') this.renderReports();
    if (viewId === 'cards') this.renderCardsView();
    if (viewId === 'invoices') this.renderInvoices();
    if (viewId === 'activity') this.renderActivity();
  }

  moveRailIndicator(instant = false) {
    const ind = document.getElementById('spRailInd');
    const active = document.querySelector('#spRailGroup .sp-rail-btn[aria-current="page"]');
    if (!ind || !active) return;
    if (instant) ind.style.transition = 'none';
    ind.style.transform = `translate3d(0, ${active.offsetTop}px, 0)`;
    if (instant) requestAnimationFrame(() => { ind.style.transition = ''; });
  }

  moveDockPill(instant = false) {
    const pill = document.getElementById('spDockPill');
    const active = document.querySelector('#spDockTrack .spatial-dock__tab[aria-selected="true"]');
    if (!pill || !active) return;
    if (instant) pill.style.transition = 'none';
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translate3d(${active.offsetLeft}px, 0, 0)`;
    if (instant) requestAnimationFrame(() => { pill.style.transition = ''; });
  }

  closeAllPopovers() {
    document.querySelectorAll('.sp-pop, .spatial-dock__menu').forEach((p) => p.setAttribute('data-open', 'false'));
    document.querySelectorAll('[data-pop-trigger], #spDockPlus').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  bindEvents() {
    document.querySelectorAll('[data-sp-nav]').forEach((btn) => {
      btn.addEventListener('click', () => this.switchView(btn.dataset.spNav));
    });

    document.querySelectorAll('[data-pop-trigger]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetId = btn.dataset.popTrigger;
        const pop = document.getElementById(targetId);
        const wasOpen = pop?.getAttribute('data-open') === 'true';
        this.closeAllPopovers();
        if (!wasOpen && pop) {
          pop.setAttribute('data-open', 'true');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.getElementById('spRailMoreBtn')?.addEventListener('click', () => {
      const box = document.getElementById('spRailMore');
      const btn = document.getElementById('spRailMoreBtn');
      const open = box?.getAttribute('data-open') !== 'true';
      box?.setAttribute('data-open', String(open));
      btn?.setAttribute('aria-expanded', String(open));
    });

    document.getElementById('spDockPlus')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = document.getElementById('spDockMenu');
      const btn = e.currentTarget;
      const open = menu?.getAttribute('data-open') !== 'true';
      this.closeAllPopovers();
      menu?.setAttribute('data-open', String(open));
      btn.setAttribute('aria-expanded', String(open));
    });

    document.querySelectorAll('[data-quick-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.quickAct;
        this.closeAllPopovers();
        if (act === 'transfer') this.openTransferModal('out');
        else if (act === 'request') this.openTransferModal('in');
        else if (act === 'card') this.openAddCardModal();
        else if (act === 'invoice') this.openInvoiceModal();
        else if (act === 'replay') this.replayIntro();
        else if (act === 'palette') this.openPalette();
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.sp-anchor, .spatial-dock-wrap, .sp-wallet')) {
        this.closeAllPopovers();
        if (this.state.activeWalletMenu) {
          this.state.activeWalletMenu = null;
          this.renderWallets();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        this.openPalette();
      } else if (e.key === 'Escape') {
        this.closeAllPopovers();
        this.closeModals();
      }
    });

    // AI Command Bar
    document.getElementById('spAskForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('spAskInput');
      this.runAiCommand(inp?.value || '');
      if (inp) inp.value = '';
    });

    // Notifications mark all read
    document.getElementById('spMarkReadBtn')?.addEventListener('click', () => {
      this.state.notifications.forEach((n) => { n.unread = false; });
      this.renderNotifications();
      this.toasts.show('Todas las notificaciones marcadas como leídas', 'ok');
    });

    // Currency switcher
    document.getElementById('spCurrencySelect')?.addEventListener('change', (e) => {
      this.state.currency = e.target.value;
      this.renderOverview();
      this.toasts.show(`Divisa activa: ${this.state.currency}`, 'info');
    });

    // Search & filter in overview table
    document.getElementById('spLedgerSearch')?.addEventListener('input', (e) => {
      this.state.search = e.target.value;
      this.renderLedgerTable();
    });
    document.querySelectorAll('[data-status-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.statusFilter = btn.dataset.statusFilter;
        document.querySelectorAll('[data-status-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.renderLedgerTable();
      });
    });

    // Bulk bar actions
    document.querySelectorAll('[data-sp-bulk]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleBulk(btn.dataset.spBulk));
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll('[data-sp-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModals());
    });
    document.querySelectorAll('.overlay-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) this.closeModals();
      });
    });

    // Transfer modal submit
    document.getElementById('spTransferForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitTransfer();
    });
    document.querySelectorAll('[data-q-amt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('spTrAmount').value = btn.dataset.qAmt;
      });
    });

    // Add card modal
    document.getElementById('spAddCardForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitAddCard();
    });
    document.querySelectorAll('[data-new-card-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const skin = btn.dataset.newCardSkin;
        document.getElementById('spNewCardPreview')?.setAttribute('data-skin', skin);
        document.querySelectorAll('[data-new-card-skin]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });

    // Invoice modal
    document.getElementById('spInvoiceForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.submitInvoice();
    });

    // Report period buttons
    document.querySelectorAll('[data-rep-period]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.reportPeriod = btn.dataset.repPeriod;
        document.querySelectorAll('[data-rep-period]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        this.renderReports();
      });
    });

    document.getElementById('spExportCsvBtn')?.addEventListener('click', () => this.exportCsv());
    document.getElementById('spActExportBtn')?.addEventListener('click', () => this.exportCsv());
    document.getElementById('spRepExportBtn')?.addEventListener('click', () => this.exportCsv());

    // Palette input
    document.getElementById('spPaletteInput')?.addEventListener('input', (e) => this.renderPaletteList(e.target.value));
  }

  runAiCommand(raw) {
    const q = raw.trim();
    if (!q) return;
    const norm = q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

    if (norm.includes('congel')) {
      const c = this.state.cards.find((x) => x.id === this.state.selectedCardId);
      if (c) {
        c.frozen = !c.frozen;
        this.renderOverview();
        this.renderCardsView();
        this.toasts.show(c.frozen ? `Tarjeta ${c.label} congelada` : `Tarjeta ${c.label} reactivada`, c.frozen ? 'warn' : 'ok');
      }
    } else if (norm.includes('limite') || norm.includes('limit')) {
      const num = Number((q.match(/\d[\d,]*/) || ['9000'])[0].replace(/,/g, ''));
      this.state.monthlyLimitUsd = Math.max(2000, Math.min(25000, num));
      this.renderOverview();
      this.renderCardsView();
      this.toasts.show(`Límite mensual ajustado a $${this.state.monthlyLimitUsd.toLocaleString('en-US')}`, 'ok');
    } else if (norm.includes('refract')) {
      this.state.profileId = 'refract-dark';
      this.state.glassCards = true;
      this.state.scene = 'noir';
      this.state.accentId = 'ember';
      this.applyTheme(true);
      this.toasts.show('Skin Refract Liquid Dark aplicado', 'ok');
    } else if (norm.includes('vertix')) {
      this.state.profileId = 'vertix-glass';
      this.state.glassCards = true;
      this.state.scene = 'sunlit';
      this.state.accentId = 'emerald';
      this.applyTheme(true);
      this.toasts.show('Skin Vertix Spatial Glass aplicado', 'ok');
    } else if (norm.includes('limora')) {
      this.state.profileId = 'limora-olive';
      this.state.glassCards = false;
      this.applyTheme(true);
      this.toasts.show('Skin Limora Olive & Lime aplicado', 'ok');
    } else if (norm.includes('report')) {
      this.switchView('reports');
    } else if (norm.includes('factura') || norm.includes('invoice')) {
      this.switchView('invoices');
    } else if (norm.includes('tarjeta') || norm.includes('card')) {
      this.switchView('cards');
    } else if (norm.includes('pendient')) {
      this.state.statusFilter = 'Pendiente';
      this.switchView('overview');
      this.renderLedgerTable();
      this.toasts.show('Tabla filtrada por: Pendiente', 'info');
    } else if (norm.includes('enviar') || norm.includes('transfer')) {
      const m = q.match(/\d[\d,]*/);
      this.openTransferModal('out', m ? Number(m[0].replace(/,/g, '')) : 1500);
    } else {
      this.openPalette(q);
    }
  }

  replayIntro() {
    document.querySelectorAll('.sp-card').forEach((el) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
    this.toasts.show('Animación de entrada reproducida', 'info');
  }

  renderAll() {
    this.renderNotifications();
    this.renderOverview();
    this.renderActivity();
    this.renderCardsView();
    this.renderInvoices();
    this.renderReports();
    this.renderSettings();
  }

  renderNotifications() {
    const unread = this.state.notifications.filter((n) => n.unread).length;
    const dot = document.getElementById('spBellDot');
    if (dot) dot.hidden = unread === 0;
    const list = document.getElementById('spNotifList');
    if (!list) return;
    list.innerHTML = this.state.notifications.map((n) => `
      <div class="sp-soft-box" style="padding:9px 11px;display:flex;justify-content:space-between;gap:8px;opacity:${n.unread ? 1 : 0.65}">
        <div>
          <strong style="display:block;font-size:12.5px">${esc(n.title)}</strong>
          <small class="muted">${esc(n.sub)}</small>
        </div>
        <span class="mono muted" style="font-size:10.5px">${esc(n.time)}</span>
      </div>
    `).join('');
  }

  renderOverview() {
    const balEl = document.getElementById('spTotalBalance');
    if (balEl) balEl.textContent = this.fmtMoney(this.state.balanceUsd);
    this.renderSparkline();
    this.renderWallets();
    this.renderOverviewCards();
    this.renderLedgerTable();
    if (this.splitMeter) {
      this.splitMeter.limit = this.state.monthlyLimitUsd;
      const pct = Math.min(100, Math.round(((this.state.spentUsd + this.state.pendingUsd) / this.state.monthlyLimitUsd) * 100));
      const range = document.querySelector('#spSplitMeter [data-split-range]');
      if (range) range.value = String(pct);
      this.splitMeter.update(pct);
    }
  }

  renderSparkline() {
    const svg = document.getElementById('spBalanceSpark');
    const readout = document.getElementById('spSparkReadout');
    if (!svg) return;
    const rate = (RATES[this.state.currency] || RATES.USD).rate;
    const data = this.state.sparkBase.map((v) => v * 1000 * rate);
    const w = 360;
    const h = 72;
    const pad = 6;
    const min = Math.min(...data) * 0.99;
    const max = Math.max(...data) * 1.01;
    const pts = data.map((v, i) => ({
      x: pad + (i / (data.length - 1)) * (w - pad * 2),
      y: h - pad - ((v - min) / Math.max(1, max - min)) * (h - pad * 2),
      v,
      day: i + 1
    }));
    const lineD = catmullRomPath(pts);
    const areaD = `${lineD} L${pts[pts.length - 1].x},${h} L${pts[0].x},${h} Z`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `
      <defs>
        <linearGradient id="spBalFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-primary)" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="var(--accent-primary)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${areaD}" fill="url(#spBalFade)"/>
      <path class="sp-spark-path" pathLength="1" d="${lineD}"/>
      <line id="spSparkRule" x1="0" y1="0" x2="0" y2="${h}" stroke="var(--border-control)" stroke-dasharray="3 3" opacity="0"/>
      <circle id="spSparkDot" cx="0" cy="0" r="4" fill="var(--bg-surface)" stroke="var(--accent-primary)" stroke-width="2" opacity="0"/>
    `;
    const rule = svg.querySelector('#spSparkRule');
    const dot = svg.querySelector('#spSparkDot');
    const last = pts[pts.length - 1];
    if (readout) readout.textContent = `Día ${last.day} · ${(RATES[this.state.currency].symbol)}${Math.round(last.v).toLocaleString('en-US')}`;

    svg.onpointermove = (e) => {
      const r = svg.getBoundingClientRect();
      const idx = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width))) * (pts.length - 1));
      const p = pts[idx];
      rule.setAttribute('x1', String(p.x));
      rule.setAttribute('x2', String(p.x));
      rule.setAttribute('opacity', '1');
      dot.setAttribute('cx', String(p.x));
      dot.setAttribute('cy', String(p.y));
      dot.setAttribute('opacity', '1');
      if (readout) readout.textContent = `Día ${p.day} · ${(RATES[this.state.currency].symbol)}${Math.round(p.v).toLocaleString('en-US')}`;
    };
    svg.onpointerleave = () => {
      rule.setAttribute('opacity', '0');
      dot.setAttribute('opacity', '0');
      if (readout) readout.textContent = `Día ${last.day} · ${(RATES[this.state.currency].symbol)}${Math.round(last.v).toLocaleString('en-US')}`;
    };
  }

  renderWallets() {
    const strip = document.getElementById('spWalletsStrip');
    if (!strip) return;
    strip.innerHTML = this.state.wallets.map((w) => `
      <div class="sp-wallet" data-menu="${this.state.activeWalletMenu === w.code}">
        <div class="flex-between">
          <strong style="font-size:12px">${esc(w.code)}</strong>
          <button type="button" class="crm-btn crm-btn--ghost crm-btn--icon" style="width:24px;height:24px;min-width:24px" data-wallet-dots="${w.code}" aria-label="Opciones ${w.code}">⋯</button>
        </div>
        <strong class="tnum" style="font-size:13.5px">${RATES[w.code].symbol}${w.balance.toLocaleString('en-US')}</strong>
        <small class="muted" style="font-size:10.5px">${esc(w.limit)}</small>
        <span class="delta-pill ${w.active ? 'ok' : 'err'}" style="align-self:flex-start;margin-top:4px;font-size:10px">${w.active ? 'Activa' : 'Pausada'}</span>
        <div class="sp-wallet__menu">
          <button type="button" class="sp-menu-item" style="padding:4px 6px;font-size:11px" data-wallet-toggle="${w.code}">${w.active ? 'Pausar' : 'Activar'}</button>
          <button type="button" class="sp-menu-item" style="padding:4px 6px;font-size:11px" data-wallet-send="${w.code}">Transferir</button>
        </div>
      </div>
    `).join('');

    strip.querySelectorAll('[data-wallet-dots]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = b.dataset.walletDots;
        this.state.activeWalletMenu = this.state.activeWalletMenu === code ? null : code;
        this.renderWallets();
      });
    });
    strip.querySelectorAll('[data-wallet-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const w = this.state.wallets.find((x) => x.code === b.dataset.walletToggle);
        if (w) w.active = !w.active;
        this.state.activeWalletMenu = null;
        this.renderWallets();
      });
    });
    strip.querySelectorAll('[data-wallet-send]').forEach((b) => {
      b.addEventListener('click', () => {
        this.state.activeWalletMenu = null;
        this.openTransferModal('out');
      });
    });
  }

  cardMarkup(c, idPrefix) {
    return `
      <button type="button" class="corp-card3d" id="${idPrefix}-${c.id}" data-card-flip="${c.id}" data-skin="${esc(c.skin)}" data-flipped="${c.flipped}" data-frozen="${c.frozen}" style="width:100%" aria-label="Girar tarjeta ${esc(c.label)}">
        <span class="corp-card3d__inner">
          <span class="corp-card3d__face">
            <span class="corp-card3d__spark corp-card3d__spark--1 bg-anim-controlled" aria-hidden="true"></span>
            <span class="corp-card3d__spark corp-card3d__spark--2 bg-anim-controlled" aria-hidden="true"></span>
            <span class="corp-card3d__top">
              <span class="corp-card3d__pill">${c.frozen ? 'Congelada' : 'Activa'}</span>
              <span class="mono" style="font-size:11px;font-weight:700">${esc(c.label)}</span>
            </span>
            <span class="corp-card3d__bottom">
              <span class="corp-card3d__meta"><small>Número</small><strong class="tnum">${esc(c.revealed ? c.full : c.masked)}</strong></span>
              <span class="corp-card3d__meta"><small>Vence</small><strong class="tnum">${esc(c.exp)}</strong></span>
            </span>
            <span class="corp-card3d__frost" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg></span>
          </span>
          <span class="corp-card3d__face corp-card3d__back">
            <span class="corp-card3d__strip"></span>
            <span class="corp-card3d__sign"><span>Ronal Vargas</span><span class="tnum">CVV ${esc(c.cvv)}</span></span>
            <span class="corp-card3d__note">Tarjeta virtual · CRM UI Lab Spatial Demo</span>
            <span class="corp-card3d__frost" aria-hidden="true"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg></span>
          </span>
        </span>
      </button>
    `;
  }

  renderOverviewCards() {
    const box = document.getElementById('spOverviewCardSlot');
    const c = this.state.cards.find((x) => x.id === this.state.selectedCardId) || this.state.cards[0];
    if (!box || !c) return;
    box.innerHTML = this.cardMarkup(c, 'ovc');
    box.querySelector('[data-card-flip]')?.addEventListener('click', () => {
      c.flipped = !c.flipped;
      this.renderOverviewCards();
      this.renderCardsView();
    });
  }

  filteredLedger() {
    const q = this.state.search.trim().toLowerCase();
    return this.state.ledger.filter((r) => {
      const mStatus = this.state.statusFilter === 'ALL' || r.status === this.state.statusFilter;
      const mText = !q || r.activity.toLowerCase().includes(q) || r.id.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
      return mStatus && mText;
    });
  }

  renderLedgerTable() {
    const tbody = document.getElementById('spLedgerBody');
    const bulkBar = document.getElementById('spBulkBar');
    const bulkCount = document.getElementById('spBulkCount');
    if (!tbody) return;
    const rows = this.filteredLedger();
    tbody.innerHTML = rows.map((r) => {
      const tone = r.status === 'Completado' ? 'ok' : r.status === 'Pendiente' ? 'warn' : 'info';
      const checked = this.state.selectedIds.has(r.id);
      return `
        <tr data-selected="${checked}">
          <td><input type="checkbox" style="appearance:auto;-webkit-appearance:auto;width:15px;height:15px;accent-color:var(--accent-primary)" data-row-sel="${r.id}" ${checked ? 'checked' : ''} aria-label="Seleccionar ${esc(r.id)}"></td>
          <td class="mono muted">${esc(r.id)}</td>
          <td><button type="button" style="font-weight:600;text-align:left" data-receipt="${r.id}">${esc(r.activity)}</button></td>
          <td><span class="delta-pill ${tone}">${esc(r.status)}</span></td>
          <td class="text-right tnum" style="font-weight:600;color:${r.type === 'in' ? 'var(--status-ok-fg)' : 'var(--text-primary)'}">${r.type === 'in' ? '+' : '−'}${this.fmtMoney(r.amount)}</td>
          <td class="tnum muted">${esc(r.date)}</td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-row-sel]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.rowSel;
        if (chk.checked) this.state.selectedIds.add(id);
        else this.state.selectedIds.delete(id);
        this.renderLedgerTable();
      });
    });
    tbody.querySelectorAll('[data-receipt]').forEach((b) => {
      b.addEventListener('click', () => this.openReceipt(b.dataset.receipt));
    });

    const n = this.state.selectedIds.size;
    if (bulkBar) bulkBar.setAttribute('data-open', String(n > 0));
    if (bulkCount) bulkCount.textContent = `${n} sel.`;
  }

  handleBulk(action) {
    if (action === 'clear') {
      this.state.selectedIds.clear();
    } else if (action === 'complete') {
      this.state.ledger.forEach((r) => { if (this.state.selectedIds.has(r.id)) r.status = 'Completado'; });
      this.toasts.show(`${this.state.selectedIds.size} operaciones completadas`, 'ok');
      this.state.selectedIds.clear();
    } else if (action === 'pending') {
      this.state.ledger.forEach((r) => { if (this.state.selectedIds.has(r.id)) r.status = 'Pendiente'; });
      this.state.selectedIds.clear();
    } else if (action === 'csv') {
      this.exportCsv();
    } else if (action === 'delete') {
      const removed = this.state.ledger.filter((r) => this.state.selectedIds.has(r.id));
      this.state.ledger = this.state.ledger.filter((r) => !this.state.selectedIds.has(r.id));
      this.state.selectedIds.clear();
      this.toasts.show(`${removed.length} registros eliminados`, 'warn', {
        undoLabel: 'Deshacer',
        onUndo: () => {
          this.state.ledger.unshift(...removed);
          this.renderLedgerTable();
          this.renderActivity();
        }
      });
    }
    this.renderLedgerTable();
    this.renderActivity();
  }

  renderActivity() {
    const tl = document.getElementById('spActivityTimeline');
    if (!tl) return;
    tl.innerHTML = this.state.ledger.map((r) => `
      <div class="sp-tl-item">
        <div class="flex-between">
          <strong style="font-size:13px">${esc(r.activity)}</strong>
          <strong class="tnum">${r.type === 'in' ? '+' : '−'}${this.fmtMoney(r.amount)}</strong>
        </div>
        <div class="flex-between" style="margin-top:4px">
          <span class="crm-hint">${esc(r.category)} · ${esc(r.status)}</span>
          <span class="mono crm-hint">${esc(r.date)}</span>
        </div>
      </div>
    `).join('');
  }

  renderCardsView() {
    const stage = document.getElementById('spCardsHero');
    const picker = document.getElementById('spCardsPicker');
    const controls = document.getElementById('spCardsControls');
    const c = this.state.cards.find((x) => x.id === this.state.selectedCardId) || this.state.cards[0];
    if (!stage || !c) return;
    stage.innerHTML = `<div style="max-width:360px;margin:0 auto">${this.cardMarkup(c, 'hero')}</div>`;
    stage.querySelector('[data-card-flip]')?.addEventListener('click', () => {
      c.flipped = !c.flipped;
      this.renderCardsView();
      this.renderOverviewCards();
    });

    if (picker) {
      picker.innerHTML = this.state.cards.map((card) => `
        <button type="button" class="profile-chip" data-pick-card="${card.id}" aria-pressed="${card.id === c.id}">${esc(card.label)} · ${card.masked.slice(-4)}</button>
      `).join('') + `<button type="button" class="crm-btn crm-btn--outline" id="spCardsNewBtn">+ Nueva tarjeta</button>`;
      picker.querySelectorAll('[data-pick-card]').forEach((b) => {
        b.addEventListener('click', () => {
          this.state.selectedCardId = b.dataset.pickCard;
          this.renderCardsView();
          this.renderOverviewCards();
        });
      });
      picker.querySelector('#spCardsNewBtn')?.addEventListener('click', () => this.openAddCardModal());
    }

    if (controls) {
      controls.innerHTML = `
        <div class="flex-row" style="gap:8px;margin-bottom:12px">
          <button type="button" class="crm-btn crm-btn--outline" id="spBtnFlip">Girar 180°</button>
          <button type="button" class="crm-btn crm-btn--outline" id="spBtnFreeze">${c.frozen ? 'Descongelar' : 'Congelar'}</button>
          <button type="button" class="crm-btn crm-btn--outline" id="spBtnReveal">${c.revealed ? 'Ocultar Nº' : 'Mostrar Nº'}</button>
          <button type="button" class="crm-btn crm-btn--outline" id="spBtnCopy">Copiar Nº</button>
        </div>
        <div class="sp-soft-box flex-col" style="gap:10px">
          <div class="flex-between"><span>Pagos online</span><button type="button" class="crm-switch" role="switch" aria-checked="${c.online}" data-card-sw="online"><span class="crm-switch__thumb"></span></button></div>
          <div class="flex-between"><span>Compras internacionales</span><button type="button" class="crm-switch" role="switch" aria-checked="${c.intl}" data-card-sw="intl"><span class="crm-switch__thumb"></span></button></div>
          <div class="flex-between"><span>Retiros ATM</span><button type="button" class="crm-switch" role="switch" aria-checked="${c.atm}" data-card-sw="atm"><span class="crm-switch__thumb"></span></button></div>
        </div>
        <div class="sp-soft-box" style="margin-top:12px">
          <div class="flex-between"><span>Límite mensual</span><strong class="tnum" id="spLimitLiveVal">$${this.state.monthlyLimitUsd.toLocaleString('en-US')}</strong></div>
          <input type="range" id="spCardsLimitRange" class="bg-range" style="width:100%;margin-top:8px" min="2000" max="25000" step="500" value="${this.state.monthlyLimitUsd}">
        </div>
      `;
      controls.querySelector('#spBtnFlip')?.addEventListener('click', () => { c.flipped = !c.flipped; this.renderCardsView(); this.renderOverviewCards(); });
      controls.querySelector('#spBtnFreeze')?.addEventListener('click', () => {
        c.frozen = !c.frozen;
        this.renderCardsView();
        this.renderOverviewCards();
        this.toasts.show(c.frozen ? 'Tarjeta congelada' : 'Tarjeta reactivada', c.frozen ? 'warn' : 'ok');
      });
      controls.querySelector('#spBtnReveal')?.addEventListener('click', () => { c.revealed = !c.revealed; this.renderCardsView(); this.renderOverviewCards(); });
      controls.querySelector('#spBtnCopy')?.addEventListener('click', () => {
        navigator.clipboard?.writeText(c.full.replace(/\s+/g, '')).catch(() => {});
        this.toasts.show('Número copiado al portapapeles', 'ok');
      });
      controls.querySelectorAll('[data-card-sw]').forEach((sw) => {
        sw.addEventListener('click', () => {
          const k = sw.dataset.cardSw;
          c[k] = !c[k];
          this.renderCardsView();
        });
      });
      controls.querySelector('#spCardsLimitRange')?.addEventListener('input', (e) => {
        this.state.monthlyLimitUsd = Number(e.target.value);
        const lv = controls.querySelector('#spLimitLiveVal');
        if (lv) lv.textContent = `$${this.state.monthlyLimitUsd.toLocaleString('en-US')}`;
        this.renderOverview();
      });
    }
  }

  renderInvoices() {
    const list = document.getElementById('spInvList');
    const preview = document.getElementById('spInvPreview');
    if (!list || !preview) return;
    const inv = this.state.invoices.find((i) => i.id === this.state.selectedInvoiceId) || this.state.invoices[0];
    list.innerHTML = this.state.invoices.map((item) => {
      const total = item.items.reduce((s, l) => s + l.qty * l.price, 0);
      return `
        <button type="button" class="sp-soft-box flex-between" style="width:100%;text-align:left;border-color:${item.id === inv.id ? 'var(--accent-primary)' : 'var(--border-subtle)'}" data-pick-inv="${item.id}">
          <div><strong style="display:block">${esc(item.client)}</strong><small class="mono muted">${esc(item.id)} · Vence ${esc(item.due)}</small></div>
          <div style="text-align:right"><strong class="tnum" style="display:block">${this.fmtMoney(total, 0)}</strong><span class="delta-pill ${item.status === 'paid' ? 'ok' : 'warn'}">${item.status === 'paid' ? 'Pagada' : 'Pendiente'}</span></div>
        </button>
      `;
    }).join('');
    list.querySelectorAll('[data-pick-inv]').forEach((b) => {
      b.addEventListener('click', () => {
        this.state.selectedInvoiceId = b.dataset.pickInv;
        this.renderInvoices();
      });
    });

    const total = inv.items.reduce((s, l) => s + l.qty * l.price, 0);
    preview.innerHTML = `
      <div class="sp-paper">
        <span class="sp-stamp" data-status="${inv.status}">${inv.status === 'paid' ? 'PAGADA' : 'PENDIENTE'}</span>
        <div class="flex-between"><div><span class="crm-hint">CRM UI Lab · Facturación</span><h3 style="font-size:20px">${esc(inv.id)}</h3></div></div>
        <div class="flex-between" style="border-top:1px dashed var(--border-control);padding-top:10px">
          <div><small class="muted">Cliente</small><strong style="display:block">${esc(inv.client)}</strong></div>
          <div style="text-align:right"><small class="muted">Vencimiento</small><strong class="tnum" style="display:block">${esc(inv.due)}</strong></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
          ${inv.items.map((l) => `<div class="flex-between" style="font-size:12.5px"><span>${esc(l.desc)}</span><strong class="tnum">${this.fmtMoney(l.price * l.qty, 0)}</strong></div>`).join('')}
        </div>
        <div class="flex-between" style="border-top:1px solid var(--border-subtle);padding-top:10px;font-size:16px"><strong>Total</strong><strong class="tnum">${this.fmtMoney(total, 0)}</strong></div>
        <div class="flex-row" style="gap:8px">
          <button type="button" class="crm-btn" id="spToggleInvPaid">${inv.status === 'paid' ? 'Marcar pendiente' : 'Marcar pagada'}</button>
          <button type="button" class="crm-btn crm-btn--outline" id="spNewInvOpen">+ Nueva factura</button>
        </div>
      </div>
    `;
    preview.querySelector('#spToggleInvPaid')?.addEventListener('click', () => {
      inv.status = inv.status === 'paid' ? 'pending' : 'paid';
      this.renderInvoices();
      this.toasts.show(`Factura ${inv.id}: ${inv.status === 'paid' ? 'Pagada' : 'Pendiente'}`, 'ok');
    });
    preview.querySelector('#spNewInvOpen')?.addEventListener('click', () => this.openInvoiceModal());
  }

  renderReports() {
    const lineSvg = document.getElementById('spReportLineSvg');
    const donutEl = document.getElementById('spReportDonut');
    const sets = {
      week: { labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], inc: [12, 16, 14, 19, 24, 15, 18], exp: [7, 8, 9, 10, 11, 6, 8] },
      month: { labels: ['S1', 'S2', 'S3', 'S4'], inc: [48, 56, 61, 69], exp: [26, 29, 24, 31] },
      year: { labels: ['Ene', 'Mar', 'May', 'Jul', 'Sep', 'Nov', 'Dic'], inc: [42, 49, 64, 58, 72, 81, 94], exp: [24, 28, 30, 29, 34, 38, 40] }
    };
    const s = sets[this.state.reportPeriod] || sets.year;
    if (lineSvg) {
      const w = 480;
      const h = 180;
      const pad = 18;
      const max = Math.max(...s.inc, ...s.exp) * 1.1;
      const toPts = (arr) => arr.map((v, i) => ({ x: pad + (i / (arr.length - 1)) * (w - pad * 2), y: h - pad - (v / max) * (h - pad * 2) }));
      const pInc = catmullRomPath(toPts(s.inc));
      const pExp = catmullRomPath(toPts(s.exp));
      lineSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      lineSvg.innerHTML = `
        <path d="${pInc}" fill="none" stroke="var(--accent-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${pExp}" fill="none" stroke="var(--text-muted)" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }

    if (donutEl) {
      const cats = [
        { name: 'Software', pct: 34, color: 'var(--accent-primary)' },
        { name: 'Viajes', pct: 24, color: '#3B82F6' },
        { name: 'Marketing', pct: 26, color: '#D97706' },
        { name: 'Operación', pct: 16, color: '#7C3AED' }
      ];
      const r = 60;
      const c = 2 * Math.PI * r;
      let offset = 0;
      const segs = cats.map((item) => {
        const len = (item.pct / 100) * c;
        const markup = `<circle class="sp-donut-seg" cx="80" cy="80" r="${r}" fill="none" stroke="${item.color}" stroke-width="22" stroke-dasharray="${len.toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 80 80)" data-donut-name="${item.name}" data-donut-pct="${item.pct}%"/>`;
        offset += len;
        return markup;
      }).join('');
      donutEl.innerHTML = `
        <svg width="160" height="160" viewBox="0 0 160 160">
          ${segs}
          <text id="spDonutText" x="80" y="76" text-anchor="middle" fill="var(--text-primary)" font-size="20" font-weight="700">100%</text>
          <text id="spDonutSub" x="80" y="96" text-anchor="middle" fill="var(--text-muted)" font-size="11">Total gasto</text>
        </svg>
        <div class="flex-col" style="gap:6px">
          ${cats.map((item) => `<span style="display:flex;align-items:center;gap:8px;font-size:12.5px"><span style="width:10px;height:10px;border-radius:3px;background:${item.color}"></span><span>${item.name}</span><strong class="tnum" style="margin-left:auto">${item.pct}%</strong></span>`).join('')}
        </div>
      `;
      donutEl.querySelectorAll('[data-donut-name]').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          donutEl.querySelector('#spDonutText').textContent = el.dataset.donutPct;
          donutEl.querySelector('#spDonutSub').textContent = el.dataset.donutName;
        });
        el.addEventListener('click', () => {
          donutEl.querySelector('#spDonutText').textContent = el.dataset.donutPct;
          donutEl.querySelector('#spDonutSub').textContent = el.dataset.donutName;
        });
      });
      donutEl.querySelector('svg')?.addEventListener('mouseleave', () => {
        donutEl.querySelector('#spDonutText').textContent = '100%';
        donutEl.querySelector('#spDonutSub').textContent = 'Total gasto';
      });
    }
  }

  renderSettings() {
    const grid = document.getElementById('spSkinsGrid');
    const accents = document.getElementById('spAccentsRow');
    if (grid) {
      grid.innerHTML = Object.values(PRESET_PROFILES).map((p) => `
        <button type="button" class="sp-skin-card" data-sp-skin="${p.id}" aria-pressed="${this.state.profileId === p.id}">
          <div class="sp-skin-preview" style="background:${p.tokens['--bg-canvas']}">
            <span style="border-radius:6px;background:${p.tokens['--bg-surface']}"></span>
            <span style="border-radius:6px;background:${p.tokens['--bg-surface']}"></span>
            <span style="border-radius:6px;background:${p.tokens['--accent-primary']}"></span>
          </div>
          <div class="flex-between">
            <strong style="font-size:12.5px">${esc(p.label)}</strong>
            <span class="mono muted" style="font-size:10px">${p.glassCards ? 'GLASS' : 'FLAT'}</span>
          </div>
        </button>
      `).join('');
      grid.querySelectorAll('[data-sp-skin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = PRESET_PROFILES[btn.dataset.spSkin];
          this.state.profileId = p.id;
          this.state.glassCards = Boolean(p.glassCards);
          this.state.scene = p.bgConfig?.spatial?.scene || (relativeLuminance(p.tokens['--bg-canvas']) > 0.42 ? 'sunlit' : 'noir');
          this.state.accentId = p.id === 'refract-dark' ? 'ember' : 'emerald';
          this.applyTheme(true);
          this.toasts.show(`Skin activo: ${p.label}`, 'ok');
        });
      });
    }
    if (accents) {
      accents.innerHTML = ACCENTS.map((a) => `
        <button type="button" class="sp-accent-dot" style="background:${a.hex}" data-sp-set-accent="${a.id}" aria-pressed="${this.state.accentId === a.id}" aria-label="${a.label}"></button>
      `).join('');
      accents.querySelectorAll('[data-sp-set-accent]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.state.accentId = btn.dataset.spSetAccent;
          this.applyTheme(true);
        });
      });
    }
    const gSw = document.getElementById('spGlassToggle');
    gSw?.setAttribute('aria-checked', String(this.state.glassCards));
    gSw && (gSw.onclick = () => {
      this.state.glassCards = !this.state.glassCards;
      this.applyTheme(true);
    });
    document.querySelectorAll('[data-sp-scene]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.spScene === this.state.scene));
      b.onclick = () => {
        this.state.scene = b.dataset.spScene;
        this.applyTheme(true);
      };
    });
    document.querySelectorAll('[data-sp-density]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.spDensity === this.state.density));
      b.onclick = () => {
        this.state.density = b.dataset.spDensity;
        this.applyTheme(true);
      };
    });
  }

  openTransferModal(dir = 'out', presetAmt = 500) {
    this.transferDir = dir;
    document.getElementById('spTrTitle').textContent = dir === 'out' ? 'Transferir fondos' : 'Solicitar pago';
    document.getElementById('spTrAmount').value = String(presetAmt);
    document.getElementById('spTrContact').value = QUICK_CONTACTS[0].name;
    document.getElementById('spTransferModal').setAttribute('data-open', 'true');
  }

  submitTransfer() {
    const amt = Math.max(1, Number(document.getElementById('spTrAmount').value) || 0);
    const contact = document.getElementById('spTrContact').value.trim() || 'Cuenta Externa';
    if (this.transferDir === 'out') this.state.balanceUsd -= amt;
    else this.state.balanceUsd += amt;
    this.state.ledger.unshift({
      id: `OP-${109 + this.state.ledger.length}`,
      activity: `${this.transferDir === 'out' ? 'Transferencia' : 'Solicitud'} · ${contact}`,
      amount: amt,
      type: this.transferDir === 'out' ? 'out' : 'in',
      status: 'Completado',
      date: '2026-12-29',
      category: 'Clientes'
    });
    this.closeModals();
    this.renderAll();
    this.toasts.show(`${this.transferDir === 'out' ? 'Enviados' : 'Solicitados'} ${this.fmtMoney(amt)} · ${contact}`, 'ok');
  }

  openAddCardModal() {
    document.getElementById('spAddCardModal').setAttribute('data-open', 'true');
  }

  submitAddCard() {
    const label = document.getElementById('spNewCardLabel').value.trim() || 'Nueva Tarjeta';
    const skin = document.getElementById('spNewCardPreview').getAttribute('data-skin') || 'emerald';
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    const id = `c${Date.now()}`;
    this.state.cards.push({
      id, label, skin, masked: `••••  ••••  ••••  ${last4}`, full: `4916  5520  8810  ${last4}`,
      exp: '12/30', cvv: String(Math.floor(100 + Math.random() * 900)),
      frozen: false, flipped: false, revealed: false, online: true, intl: true, atm: false
    });
    this.state.selectedCardId = id;
    this.closeModals();
    this.renderOverviewCards();
    this.renderCardsView();
    this.toasts.show(`Tarjeta "${label}" creada`, 'ok');
  }

  openInvoiceModal() {
    document.getElementById('spInvoiceModal').setAttribute('data-open', 'true');
  }

  submitInvoice() {
    const client = document.getElementById('spInvClient').value.trim() || 'Cliente Nuevo';
    const amount = Math.max(100, Number(document.getElementById('spInvAmt').value) || 0);
    const id = `INV-${207 + this.state.invoices.length}`;
    this.state.invoices.unshift({
      id, client, issued: '2026-12-29', due: '2027-01-28', status: 'pending',
      items: [{ desc: 'Servicios CRM & Licencias', qty: 1, price: amount }]
    });
    this.state.selectedInvoiceId = id;
    this.closeModals();
    this.switchView('invoices');
    this.renderInvoices();
    this.toasts.show(`Factura ${id} emitida`, 'ok');
  }

  openReceipt(id) {
    const row = this.state.ledger.find((r) => r.id === id);
    if (!row) return;
    document.getElementById('spReceiptBody').innerHTML = `
      <div class="flex-between"><span class="muted">Referencia</span><strong class="mono">${esc(row.id)}</strong></div>
      <div class="flex-between"><span class="muted">Concepto</span><strong>${esc(row.activity)}</strong></div>
      <div class="flex-between"><span class="muted">Estado</span><span class="delta-pill ok">${esc(row.status)}</span></div>
      <div class="flex-between"><span class="muted">Fecha</span><span class="tnum">${esc(row.date)}</span></div>
      <div class="flex-between" style="border-top:1px dashed var(--border-control);padding-top:10px;font-size:18px"><strong>Total</strong><strong class="tnum">${this.fmtMoney(row.amount)}</strong></div>
    `;
    document.getElementById('spReceiptModal').setAttribute('data-open', 'true');
  }

  openPalette(initial = '') {
    const modal = document.getElementById('spPaletteModal');
    const inp = document.getElementById('spPaletteInput');
    modal.setAttribute('data-open', 'true');
    inp.value = initial;
    this.renderPaletteList(initial);
    setTimeout(() => inp.focus(), 40);
  }

  renderPaletteList(query = '') {
    const list = document.getElementById('spPaletteList');
    if (!list) return;
    const items = [
      { label: 'Ir a Resumen', run: () => this.switchView('overview') },
      { label: 'Ir a Actividad & Ledger', run: () => this.switchView('activity') },
      { label: 'Ir a Tarjetas & Límites', run: () => this.switchView('cards') },
      { label: 'Ir a Pipeline & Facturas', run: () => this.switchView('invoices') },
      { label: 'Ir a Agenda & Recordatorios', run: () => this.switchView('schedule') },
      { label: 'Ir a Reportes Analíticos', run: () => this.switchView('reports') },
      { label: 'Ir a Apariencia & Skins', run: () => this.switchView('settings') },
      { label: 'Nueva Transferencia', run: () => this.openTransferModal('out') },
      { label: 'Nueva Tarjeta 3D', run: () => this.openAddCardModal() },
      { label: 'Exportar Ledger CSV', run: () => this.exportCsv() },
      { label: 'Volver a CRM UI Lab (43 controles)', run: () => { window.location.href = './index.html'; } }
    ];
    const q = query.trim().toLowerCase();
    const filtered = items.filter((i) => !q || i.label.toLowerCase().includes(q));
    list.innerHTML = filtered.map((it, idx) => `<button type="button" class="sp-menu-item" data-pal-idx="${idx}"><span>${esc(it.label)}</span><span class="muted">↵</span></button>`).join('');
    list.querySelectorAll('[data-pal-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        this.closeModals();
        filtered[Number(b.dataset.palIdx)].run();
      });
    });
  }

  exportCsv() {
    const header = 'ID,Concepto,Tipo,Estado,Monto_USD,Fecha,Categoria\n';
    const body = this.state.ledger.map((r) => `${r.id},"${r.activity}",${r.type},${r.status},${r.amount},${r.date},${r.category}`).join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crm-ui-lab-ledger.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toasts.show('CSV exportado (crm-ui-lab-ledger.csv)', 'ok');
  }

  closeModals() {
    document.querySelectorAll('.overlay-backdrop').forEach((m) => m.setAttribute('data-open', 'false'));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.__SPATIAL_DEMO__ = new SpatialDemoApp();
});
