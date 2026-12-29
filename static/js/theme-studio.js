const STORAGE_KEY = 'crm_ui_lab_theme_v1';
const CUSTOM_PROFILES_KEY = 'crm_ui_lab_custom_profiles_v1';

const DEFAULT_BG_CONFIG = {
  meshColors: ['#2BFF4F', '#00B3FF', '#7A5CFF', '#FF5AA0'],
  aurora: { playing: true, speed: 7, opacity: 62, mode: 'wave' },
  image: { url: '', name: '', opacity: 55, blur: 0, fit: 'cover' },
  dither: { useBrand: true, color1: '#0B0D12', color2: '#C7F000', pixelSize: 3 },
  spatial: { scene: 'sunlit', veil: 18, blur: 0 }
};

function makeBgConfig(spatialOverride = {}) {
  return {
    meshColors: [...DEFAULT_BG_CONFIG.meshColors],
    aurora: { ...DEFAULT_BG_CONFIG.aurora },
    image: { ...DEFAULT_BG_CONFIG.image },
    dither: { ...DEFAULT_BG_CONFIG.dither },
    spatial: { ...DEFAULT_BG_CONFIG.spatial, ...spatialOverride }
  };
}

export const PRESET_PROFILES = {
  'twenty-light': {
    id: 'twenty-light',
    label: 'Twenty Light',
    swatch: '#FFFFFF',
    builtin: true,
    ctaUsesAccent: false,
    font: 'Inter',
    radius: 8,
    density: 'standard',
    glassCards: false,
    background: 'none',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#F7F8FA',
      '--bg-surface': '#FFFFFF',
      '--bg-elevated': '#F0F2F5',
      '--border-subtle': '#DFE1E5',
      '--border-control': '#8C9198',
      '--text-primary': '#101317',
      '--text-secondary': '#494D54',
      '--text-muted': '#686C73',
      '--accent-primary': '#215CD0',
      '--cta-solid-bg': '#15171B',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#005220',
      '--status-ok-bg': '#E0F7E5',
      '--status-warn-fg': '#733900',
      '--status-warn-bg': '#FFEFD1',
      '--status-err-fg': '#8F151E',
      '--status-err-bg': '#FFE8E6',
      '--status-info-fg': '#154694',
      '--status-info-bg': '#E3F1FF'
    }
  },
  'linear-dark': {
    id: 'linear-dark',
    label: 'Linear Dark',
    swatch: '#5E6AD2',
    builtin: true,
    ctaUsesAccent: true,
    font: 'Inter',
    radius: 8,
    density: 'standard',
    glassCards: false,
    background: 'none',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#08090A',
      '--bg-surface': '#0F1011',
      '--bg-elevated': '#191A1B',
      '--border-subtle': '#23252A',
      '--border-control': '#5E636E',
      '--text-primary': '#EEF0F3',
      '--text-secondary': '#B4B8C0',
      '--text-muted': '#8A8F98',
      '--accent-primary': '#5E6AD2',
      '--cta-solid-bg': '#5E6AD2',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#89E2A2',
      '--status-ok-bg': '#0E2615',
      '--status-warn-fg': '#FBC369',
      '--status-warn-bg': '#2F1E02',
      '--status-err-fg': '#FFA29F',
      '--status-err-bg': '#361413',
      '--status-info-fg': '#98CBFF',
      '--status-info-bg': '#132139'
    }
  },
  'espresso-mono': {
    id: 'espresso-mono',
    label: 'Espresso Mono',
    swatch: '#171717',
    builtin: true,
    ctaUsesAccent: true,
    font: 'Inter',
    radius: 6,
    density: 'standard',
    glassCards: false,
    background: 'none',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#F6F6F5',
      '--bg-surface': '#FFFFFF',
      '--bg-elevated': '#EDEDEB',
      '--border-subtle': '#E2E2DF',
      '--border-control': '#878782',
      '--text-primary': '#171717',
      '--text-secondary': '#4A4A48',
      '--text-muted': '#6E6E6A',
      '--accent-primary': '#171717',
      '--cta-solid-bg': '#171717',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#0A5427',
      '--status-ok-bg': '#E4F5EA',
      '--status-warn-fg': '#753B00',
      '--status-warn-bg': '#FDF0D5',
      '--status-err-fg': '#8E1720',
      '--status-err-bg': '#FCE8E6',
      '--status-info-fg': '#1F2937',
      '--status-info-bg': '#EAECEF'
    }
  },
  'graphite-lime': {
    id: 'graphite-lime',
    label: 'Graphite & Electric Lime',
    swatch: '#C7F000',
    builtin: true,
    ctaUsesAccent: true,
    font: 'Montserrat',
    radius: 8,
    density: 'standard',
    glassCards: false,
    background: 'none',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#0B0D12',
      '--bg-surface': '#171D26',
      '--bg-elevated': '#202834',
      '--border-subtle': '#283241',
      '--border-control': '#64748B',
      '--text-primary': '#F1F5F9',
      '--text-secondary': '#CBD5E1',
      '--text-muted': '#94A3B8',
      '--accent-primary': '#C7F000',
      '--cta-solid-bg': '#C7F000',
      '--cta-solid-fg': '#0B0D12',
      '--status-ok-fg': '#A3F7B5',
      '--status-ok-bg': '#0F291A',
      '--status-warn-fg': '#FCD34D',
      '--status-warn-bg': '#2E2006',
      '--status-err-fg': '#FDA4AF',
      '--status-err-bg': '#351319',
      '--status-info-fg': '#7DD3FC',
      '--status-info-bg': '#0F2537'
    }
  },
  'vertix-glass': {
    id: 'vertix-glass',
    label: 'Vertix Spatial Glass',
    swatch: '#0F7B6C',
    builtin: true,
    ctaUsesAccent: false,
    font: 'Inter',
    radius: 12,
    density: 'standard',
    glassCards: true,
    background: 'spatial',
    bgConfig: makeBgConfig({ scene: 'sunlit', veil: 18, blur: 0 }),
    tokens: {
      '--bg-canvas': '#D6CDC1',
      '--bg-surface': '#FAF8F5',
      '--bg-elevated': '#EFEAE2',
      '--border-subtle': '#DED7CC',
      '--border-control': '#7D756B',
      '--text-primary': '#161412',
      '--text-secondary': '#3B3631',
      '--text-muted': '#5E5850',
      '--accent-primary': '#0F7B6C',
      '--cta-solid-bg': '#161412',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#0E6235',
      '--status-ok-bg': '#E3F5EA',
      '--status-warn-fg': '#784500',
      '--status-warn-bg': '#FDF1D6',
      '--status-err-fg': '#991B22',
      '--status-err-bg': '#FCE8E8',
      '--status-info-fg': '#0B5D56',
      '--status-info-bg': '#DCF2EF'
    }
  },
  'refract-dark': {
    id: 'refract-dark',
    label: 'Refract Liquid Dark',
    swatch: '#F2683F',
    builtin: true,
    ctaUsesAccent: true,
    font: 'Inter',
    radius: 12,
    density: 'standard',
    glassCards: true,
    background: 'spatial',
    bgConfig: makeBgConfig({ scene: 'noir', veil: 28, blur: 0 }),
    tokens: {
      '--bg-canvas': '#07080C',
      '--bg-surface': '#12141C',
      '--bg-elevated': '#1B1E2A',
      '--border-subtle': '#262A3A',
      '--border-control': '#6B728E',
      '--text-primary': '#F4F6FB',
      '--text-secondary': '#C5CBE0',
      '--text-muted': '#8E96B2',
      '--accent-primary': '#F2683F',
      '--cta-solid-bg': '#F2683F',
      '--cta-solid-fg': '#0B0D12',
      '--status-ok-fg': '#6EE7B7',
      '--status-ok-bg': '#0C291E',
      '--status-warn-fg': '#FCD34D',
      '--status-warn-bg': '#2D1F05',
      '--status-err-fg': '#FDA4AF',
      '--status-err-bg': '#36131A',
      '--status-info-fg': '#93C5FD',
      '--status-info-bg': '#10233F'
    }
  },
  'limora-olive': {
    id: 'limora-olive',
    label: 'Limora Olive & Lime',
    swatch: '#BDEA34',
    builtin: true,
    ctaUsesAccent: false,
    font: 'Plus Jakarta Sans',
    radius: 12,
    density: 'standard',
    glassCards: false,
    background: 'none',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#E4E6DE',
      '--bg-surface': '#F7F8F4',
      '--bg-elevated': '#EAECE3',
      '--border-subtle': '#D8DDD0',
      '--border-control': '#6F7565',
      '--text-primary': '#171A10',
      '--text-secondary': '#3D4233',
      '--text-muted': '#5B6150',
      '--accent-primary': '#4D6B06',
      '--cta-solid-bg': '#171A10',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#185E2A',
      '--status-ok-bg': '#E2F3E4',
      '--status-warn-fg': '#754700',
      '--status-warn-bg': '#FBF0CE',
      '--status-err-fg': '#941E1B',
      '--status-err-bg': '#FBE7E5',
      '--status-info-fg': '#174E63',
      '--status-info-bg': '#DFF0F6'
    }
  },
  'folio-paper': {
    id: 'folio-paper',
    label: 'Folio Warm Paper',
    swatch: '#28664B',
    builtin: true,
    ctaUsesAccent: false,
    font: 'DM Sans',
    radius: 8,
    density: 'standard',
    glassCards: false,
    background: 'spatial',
    bgConfig: makeBgConfig({ scene: 'atelier', veil: 12, blur: 0 }),
    tokens: {
      '--bg-canvas': '#F3EDE2',
      '--bg-surface': '#FBF8F2',
      '--bg-elevated': '#EFE9DD',
      '--border-subtle': '#DFD6C7',
      '--border-control': '#7F7364',
      '--text-primary': '#241F1A',
      '--text-secondary': '#4A4138',
      '--text-muted': '#6B5F52',
      '--accent-primary': '#28664B',
      '--cta-solid-bg': '#241F1A',
      '--cta-solid-fg': '#FBF8F2',
      '--status-ok-fg': '#1B5E37',
      '--status-ok-bg': '#E1EFE4',
      '--status-warn-fg': '#78490A',
      '--status-warn-bg': '#F5E7C9',
      '--status-err-fg': '#8E2619',
      '--status-err-bg': '#F4E0DA',
      '--status-info-fg': '#234975',
      '--status-info-bg': '#E0E8F2'
    }
  },
  'crm-v2-volt': {
    id: 'crm-v2-volt',
    label: 'CRM v2 · Lumen Volt',
    swatch: '#D4F75C',
    builtin: true,
    ctaUsesAccent: false,
    font: 'Inter',
    radius: 12,
    density: 'standard',
    glassCards: false,
    background: 'dots',
    bgConfig: makeBgConfig(),
    tokens: {
      '--bg-canvas': '#F3F3EF',
      '--bg-surface': '#FFFFFF',
      '--bg-elevated': '#F2F2EC',
      '--border-subtle': '#E5E5DE',
      '--border-control': '#82827A',
      '--text-primary': '#0F0F0E',
      '--text-secondary': '#3A3A37',
      '--text-muted': '#66665F',
      '--accent-primary': '#536B00',
      '--cta-solid-bg': '#0F0F0E',
      '--cta-solid-fg': '#FFFFFF',
      '--status-ok-fg': '#0D7140',
      '--status-ok-bg': '#E2F5E9',
      '--status-warn-fg': '#7D5500',
      '--status-warn-bg': '#FCF1D4',
      '--status-err-fg': '#A8242A',
      '--status-err-bg': '#FDEAEA',
      '--status-info-fg': '#2350C8',
      '--status-info-bg': '#E7EEFF'
    }
  }
};

const EDITABLE_TOKENS = [
  '--bg-canvas',
  '--bg-surface',
  '--bg-elevated',
  '--border-subtle',
  '--border-control',
  '--text-primary',
  '--accent-primary',
  '--status-ok-fg',
  '--status-ok-bg',
  '--status-warn-fg',
  '--status-warn-bg',
  '--status-err-fg',
  '--status-err-bg',
  '--status-info-fg',
  '--status-info-bg'
];

const FONT_STACKS = {
  Inter: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  Montserrat: "'Montserrat', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif",
  'DM Sans': "'DM Sans', 'Inter', system-ui, -apple-system, sans-serif",
  'Space Grotesk': "'Space Grotesk', 'Inter', system-ui, -apple-system, sans-serif",
  Outfit: "'Outfit', 'Inter', system-ui, -apple-system, sans-serif",
  'IBM Plex Sans': "'IBM Plex Sans', 'Inter', system-ui, -apple-system, sans-serif",
  'JetBrains Mono': "'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace"
};

export function normalizeHex(value) {
  if (typeof value !== 'string') return null;
  const clean = value.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean.split('').map((c) => c + c).join('')}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return null;
}

export function hexToRgb(hex) {
  const n = normalizeHex(hex);
  if (!n) return null;
  return {
    r: parseInt(n.slice(1, 3), 16),
    g: parseInt(n.slice(3, 5), 16),
    b: parseInt(n.slice(5, 7), 16)
  };
}

export function relativeLuminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const lin = [rgb.r, rgb.g, rgb.b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function wcagContrast(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

export function apcaLc(textHex, bgHex) {
  const rgbT = hexToRgb(textHex);
  const rgbB = hexToRgb(bgHex);
  if (!rgbT || !rgbB) return 0;
  const y = (rgb) =>
    0.2126729 * Math.pow(rgb.r / 255, 2.4) +
    0.7151522 * Math.pow(rgb.g / 255, 2.4) +
    0.072175 * Math.pow(rgb.b / 255, 2.4);
  let yT = y(rgbT);
  let yB = y(rgbB);
  if (yT < 0.022) yT += Math.pow(0.022 - yT, 1.414);
  if (yB < 0.022) yB += Math.pow(0.022 - yB, 1.414);
  if (Math.abs(yB - yT) < 0.0005) return 0;
  const sapc =
    yB > yT
      ? (Math.pow(yB, 0.56) - Math.pow(yT, 0.57)) * 1.14
      : (Math.pow(yB, 0.65) - Math.pow(yT, 0.62)) * 1.14;
  if (Math.abs(sapc) < 0.1) return 0;
  return sapc > 0 ? (sapc - 0.027) * 100 : (sapc + 0.027) * 100;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function cloneProfiles(src) {
  const out = {};
  Object.entries(src).forEach(([k, v]) => {
    out[k] = {
      ...v,
      tokens: { ...v.tokens },
      bgConfig: v.bgConfig ? JSON.parse(JSON.stringify(v.bgConfig)) : null
    };
  });
  return out;
}

function slugifyProfileId(name) {
  const norm = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const slug = norm.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `custom-${slug || 'perfil'}`;
}

export class ThemeStudio {
  constructor(rootEl, { onNotify, onChange } = {}) {
    this.root = rootEl;
    this.onNotify = onNotify || (() => {});
    this.onChange = onChange || (() => {});
    this.profiles = { ...cloneProfiles(PRESET_PROFILES), ...this.loadLocalCustomProfiles() };
    this.state = this.loadLocalState();
    this.hasBackend = null;
    this.collapseEl = this.root.querySelector('#themeStudioCollapse');
    this.toggleBtn = this.root.querySelector('#studioToggleBtn');
    this.profileListEl = this.root.querySelector('#studioProfileList');
    this.tokenGridEl = this.root.querySelector('#studioTokenGrid');
    this.contrastGridEl = this.root.querySelector('#studioContrastGrid');
    this.exportBtn = this.root.querySelector('#studioExportBtn');
    this.resetBtn = this.root.querySelector('#studioResetBtn');
    this.customNameInput = this.root.querySelector('#studioCustomName');
    this.saveCustomBtn = this.root.querySelector('#studioSaveCustomBtn');
    this.newProfileBtn = this.root.querySelector('#studioNewProfileBtn');
    this.cancelNewBtn = this.root.querySelector('#studioCancelNewBtn');
    this.customModeHint = this.root.querySelector('#studioCustomModeHint');
    this.syncBadgeEl = this.root.querySelector('#studioSyncBadge');
    this.isCreatingNew = false;
    this.colorControls = new Map();
    this.init();
  }

  loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.tokens) {
          return parsed;
        }
      }
    } catch {
      /* ignore storage errors */
    }
    const base = PRESET_PROFILES['graphite-lime'];
    return {
      profileId: 'graphite-lime',
      density: base.density,
      radius: base.radius,
      font: base.font,
      glassCards: false,
      background: 'none',
      bgConfig: null,
      collapsed: false,
      tokens: { ...base.tokens }
    };
  }

  saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* ignore quota errors */
    }
  }

  clearLocalState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore storage errors */
    }
  }

  loadLocalCustomProfiles() {
    try {
      const raw = localStorage.getItem(CUSTOM_PROFILES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const out = {};
      Object.entries(parsed).forEach(([id, entry]) => {
        if (entry && !entry.builtin && entry.tokens) {
          out[id] = { ...entry, id, builtin: false, tokens: { ...entry.tokens } };
        }
      });
      return out;
    } catch {
      return {};
    }
  }

  saveLocalCustomProfiles() {
    try {
      const custom = {};
      Object.entries(this.profiles).forEach(([id, entry]) => {
        if (entry && !entry.builtin && !PRESET_PROFILES[id]) {
          custom[id] = { ...entry, id, builtin: false, tokens: { ...entry.tokens } };
        }
      });
      localStorage.setItem(CUSTOM_PROFILES_KEY, JSON.stringify(custom));
    } catch {
      /* ignore quota errors */
    }
  }

  setSyncStatus(label, tone = 'info') {
    if (!this.syncBadgeEl) return;
    this.syncBadgeEl.textContent = label;
    this.syncBadgeEl.className = `delta-pill ${tone}`;
  }

  init() {
    this.renderProfileChips();
    this.renderTokenEditors();
    this.bindEvents();
    this.applyAll();
    this.syncFromBackend();
  }

  async syncFromBackend() {
    try {
      const res = await fetch('/api/profiles', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const store = await res.json();
      if (store && store.profiles) {
        this.hasBackend = true;
        this.ingestStore(store, true);
        this.saveLocalCustomProfiles();
        this.setSyncStatus('JSON sincronizado', 'ok');
      }
    } catch {
      this.hasBackend = false;
      this.profiles = { ...cloneProfiles(PRESET_PROFILES), ...this.loadLocalCustomProfiles() };
      if (!this.profiles[this.state.profileId]) {
        this.state.profileId = 'graphite-lime';
      }
      this.renderProfileChips();
      this.setSyncStatus('Demo local', 'info');
    }
  }

  ingestStore(store, applyActive = true) {
    this.profiles = cloneProfiles(store.profiles);
    const activeId = store.activeProfileId && this.profiles[store.activeProfileId]
      ? store.activeProfileId
      : 'graphite-lime';
    if (applyActive) {
      const p = this.profiles[activeId];
      this.state.profileId = activeId;
      this.state.tokens = { ...p.tokens };
      this.state.font = p.font || 'Inter';
      this.state.radius = Number.isFinite(p.radius) ? p.radius : 8;
      this.state.density = p.density || 'standard';
      this.state.glassCards = Boolean(p.glassCards);
      this.state.background = p.background || 'none';
      this.state.bgConfig = p.bgConfig || null;
      this.isCreatingNew = false;
      this.syncCreateModeUI();
      if (this.customNameInput) {
        this.customNameInput.value = p.builtin ? '' : (p.label || '');
      }
      this.syncInputs();
    }
    this.renderProfileChips();
    this.applyAll();
  }

  renderProfileChips() {
    if (!this.profileListEl) return;
    const entries = Object.values(this.profiles);
    this.profileListEl.innerHTML = entries.map((p) => {
      const id = p.id || '';
      const active = id === this.state.profileId;
      const swatch = p.swatch || p.tokens?.['--accent-primary'] || '#C7F000';
      if (p.builtin) {
        return `
          <button type="button" class="profile-chip" data-profile-btn="${escapeHtml(id)}" aria-pressed="${active}">
            <span class="profile-swatch" style="background:${escapeHtml(swatch)}"></span>
            <span>${escapeHtml(p.label)}</span>
          </button>
        `;
      }
      return `
        <span class="profile-chip profile-chip--custom" aria-pressed="${active}">
          <button type="button" class="profile-chip__body" data-profile-btn="${escapeHtml(id)}" aria-pressed="${active}">
            <span class="profile-swatch" style="background:${escapeHtml(swatch)}"></span>
            <span>${escapeHtml(p.label)}</span>
          </button>
          <button type="button" class="profile-chip__del" data-profile-del="${escapeHtml(id)}" aria-label="Eliminar perfil ${escapeHtml(p.label)}">×</button>
        </span>
      `;
    }).join('');

    this.profileListEl.querySelectorAll('[data-profile-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.applyProfile(btn.getAttribute('data-profile-btn'));
      });
    });

    this.profileListEl.querySelectorAll('[data-profile-del]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteCustomProfile(btn.getAttribute('data-profile-del'));
      });
    });

    const sbBadge = document.getElementById('gsThemeStudioCount');
    if (sbBadge) sbBadge.textContent = String(entries.length);
  }

  renderTokenEditors() {
    this.tokenGridEl.innerHTML = EDITABLE_TOKENS.map((token) => {
      const val = this.state.tokens[token] || '#000000';
      return `
        <div class="token-field">
          <span class="token-field__name" title="${token}">${token}</span>
          <div class="token-field__row">
            <input type="color" class="token-color-input" data-token-color="${token}" value="${val}" aria-label="Selector color ${token}">
            <input type="text" class="token-hex-input" data-token-hex="${token}" value="${val}" maxlength="7" aria-label="Valor hexadecimal ${token}">
          </div>
        </div>
      `;
    }).join('');

    EDITABLE_TOKENS.forEach((token) => {
      const colorInput = this.tokenGridEl.querySelector(`[data-token-color="${token}"]`);
      const hexInput = this.tokenGridEl.querySelector(`[data-token-hex="${token}"]`);
      this.colorControls.set(token, { colorInput, hexInput });

      colorInput.addEventListener('input', () => {
        const norm = normalizeHex(colorInput.value);
        if (!norm) return;
        hexInput.value = norm;
        this.updateToken(token, norm);
      });

      hexInput.addEventListener('input', () => {
        const norm = normalizeHex(hexInput.value);
        if (!norm) return;
        colorInput.value = norm;
        this.updateToken(token, norm);
      });

      hexInput.addEventListener('blur', () => {
        const norm = normalizeHex(hexInput.value);
        hexInput.value = norm || this.state.tokens[token];
      });
    });
  }

  bindEvents() {
    this.root.querySelectorAll('[data-density-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.density = btn.getAttribute('data-density-btn');
        this.applyAll();
      });
    });

    this.root.querySelectorAll('[data-radius-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.radius = Number(btn.getAttribute('data-radius-btn'));
        this.applyAll();
      });
    });

    this.root.querySelectorAll('[data-font-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.font = btn.getAttribute('data-font-btn');
        this.applyAll();
      });
    });

    if (this.toggleBtn && this.collapseEl) {
      this.toggleBtn.addEventListener('click', () => {
        this.state.collapsed = !this.state.collapsed;
        this.syncCollapse();
        this.saveLocalState();
      });
    }

    this.newProfileBtn?.addEventListener('click', () => this.startNewProfileDraft());
    this.cancelNewBtn?.addEventListener('click', () => this.cancelNewProfileDraft());
    this.saveCustomBtn?.addEventListener('click', () => this.saveCustomProfile());
    this.customNameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.saveCustomProfile();
      } else if (e.key === 'Escape' && this.isCreatingNew) {
        this.cancelNewProfileDraft();
      }
    });

    if (this.resetBtn) {
      this.resetBtn.addEventListener('click', () => this.resetPresets());
    }

    if (this.exportBtn) {
      this.exportBtn.addEventListener('click', () => this.openExportModal());
    }

    const exportClose = document.getElementById('cssExportClose');
    const exportBackdrop = document.getElementById('cssExportModal');
    const exportCopy = document.getElementById('cssExportCopy');
    if (exportClose && exportBackdrop) {
      exportClose.addEventListener('click', () => exportBackdrop.setAttribute('data-open', 'false'));
      exportBackdrop.addEventListener('click', (e) => {
        if (e.target === exportBackdrop) exportBackdrop.setAttribute('data-open', 'false');
      });
    }
    if (exportCopy) {
      exportCopy.addEventListener('click', async () => {
        const css = this.buildExportCss();
        try {
          await navigator.clipboard.writeText(css);
          this.onNotify('Bloque :root copiado al portapapeles', 'ok');
        } catch {
          this.onNotify('Selecciona el bloque y copia manualmente', 'warn');
        }
      });
    }
  }

  async applyProfile(profileId, silent = false) {
    const preset = this.profiles[profileId];
    if (!preset) return;
    this.state.profileId = profileId;
    this.state.tokens = { ...preset.tokens };
    this.state.font = preset.font || 'Inter';
    this.state.radius = Number.isFinite(preset.radius) ? preset.radius : 8;
    this.state.density = preset.density || 'standard';
    this.state.glassCards = Boolean(preset.glassCards);
    this.state.background = preset.background || 'none';
    this.state.bgConfig = preset.bgConfig || null;
    this.isCreatingNew = false;
    this.syncCreateModeUI();
    if (this.customNameInput) {
      this.customNameInput.value = preset.builtin ? '' : (preset.label || '');
    }
    this.syncInputs();
    this.renderProfileChips();
    this.applyAll();
    if (!silent) {
      this.onNotify(`Perfil activo: ${preset.label}`, 'ok');
    }
    if (this.hasBackend === false) return;
    try {
      const res = await fetch('/api/profiles/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId })
      });
      if (!res.ok && (res.status === 404 || res.status === 405)) {
        this.hasBackend = false;
        this.setSyncStatus('Demo local', 'info');
      }
    } catch {
      this.hasBackend = false;
      this.setSyncStatus('Demo local', 'info');
    }
  }

  startNewProfileDraft() {
    this.isCreatingNew = true;
    if (this.state.collapsed) {
      this.state.collapsed = false;
      this.syncCollapse();
    }
    let idx = 1;
    const labels = new Set(Object.values(this.profiles).map((p) => String(p.label || '').toLowerCase()));
    while (labels.has(`personalizado ${idx}`)) idx += 1;
    if (this.customNameInput) {
      this.customNameInput.value = `Personalizado ${idx}`;
      this.customNameInput.focus();
      this.customNameInput.select();
    }
    this.syncCreateModeUI();
    this.onNotify('Ajusta colores, fuente o fondo y pulsa "Guardar en JSON".', 'info');
  }

  cancelNewProfileDraft() {
    this.isCreatingNew = false;
    const current = this.profiles[this.state.profileId];
    if (this.customNameInput) {
      this.customNameInput.value = current && !current.builtin ? current.label : '';
    }
    this.syncCreateModeUI();
  }

  syncCreateModeUI() {
    if (this.cancelNewBtn) this.cancelNewBtn.hidden = !this.isCreatingNew;
    if (this.customModeHint) {
      this.customModeHint.textContent = this.isCreatingNew
        ? 'Nuevo perfil (se creará aparte en JSON)'
        : 'Perfil personalizado (JSON Backend)';
    }
  }

  setGlassCards(enabled, silent = false) {
    this.state.glassCards = Boolean(enabled);
    document.documentElement.setAttribute('data-glass-cards', String(this.state.glassCards));
    this.saveLocalState();
    if (!silent) this.onChange({ ...this.state, tokens: { ...this.state.tokens } });
  }

  setBackgroundState({ background, bgConfig }, silent = false) {
    if (typeof background === 'string') this.state.background = background;
    if (bgConfig && typeof bgConfig === 'object') this.state.bgConfig = bgConfig;
    this.saveLocalState();
    if (!silent) this.onChange({ ...this.state, tokens: { ...this.state.tokens } });
  }

  async saveCustomProfile() {
    const name = this.customNameInput?.value.trim() || '';
    if (!name) {
      this.onNotify('Escribe un nombre para guardar el perfil personalizado.', 'warn');
      this.customNameInput?.focus();
      return;
    }

    const current = this.profiles[this.state.profileId];
    const editingSameCustom = !this.isCreatingNew && current && !current.builtin && current.label.toLowerCase() === name.toLowerCase();

    const payload = {
      id: editingSameCustom ? current.id : null,
      createNew: this.isCreatingNew,
      name,
      font: this.state.font,
      radius: this.state.radius,
      density: this.state.density,
      glassCards: Boolean(this.state.glassCards),
      background: this.state.background || 'none',
      bgConfig: this.state.bgConfig || {},
      tokens: { ...this.state.tokens }
    };

    const saveLocally = () => {
      let savedId = editingSameCustom ? current.id : slugifyProfileId(name);
      if (!editingSameCustom && this.profiles[savedId]) {
        let suffix = 2;
        while (this.profiles[`${savedId}-${suffix}`]) suffix += 1;
        savedId = `${savedId}-${suffix}`;
      }
      this.profiles[savedId] = {
        id: savedId,
        label: name,
        swatch: this.state.tokens['--accent-primary'] || '#C7F000',
        builtin: false,
        ctaUsesAccent: true,
        font: this.state.font,
        radius: this.state.radius,
        density: this.state.density,
        glassCards: Boolean(this.state.glassCards),
        background: this.state.background || 'none',
        bgConfig: this.state.bgConfig || null,
        tokens: { ...this.state.tokens }
      };
      this.state.profileId = savedId;
      this.isCreatingNew = false;
      this.syncCreateModeUI();
      this.saveLocalCustomProfiles();
      this.renderProfileChips();
      this.applyAll();
      this.setSyncStatus('Guardado local', 'ok');
      this.onNotify(`Perfil "${name}" guardado en navegador (Modo Demo)`, 'ok');
    };

    if (this.hasBackend === false) {
      saveLocally();
      return;
    }

    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          this.hasBackend = false;
          saveLocally();
          return;
        }
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      this.hasBackend = true;
      this.isCreatingNew = false;
      this.syncCreateModeUI();
      this.ingestStore(data, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('JSON guardado', 'ok');
      this.onNotify(`Perfil "${name}" guardado en JSON`, 'ok');
    } catch {
      this.hasBackend = false;
      saveLocally();
    }
  }

  async deleteCustomProfile(profileId) {
    const prevSnapshot = { activeProfileId: this.state.profileId, profiles: cloneProfiles(this.profiles) };
    const targetName = this.profiles[profileId]?.label || profileId;

    const deleteLocally = () => {
      delete this.profiles[profileId];
      if (this.state.profileId === profileId) {
        this.state.profileId = 'graphite-lime';
      }
      this.saveLocalCustomProfiles();
      this.ingestStore({ activeProfileId: this.state.profileId, profiles: this.profiles }, true);
      this.setSyncStatus('Demo local', 'info');
      this.onNotify(`Perfil "${targetName}" eliminado`, 'warn', {
        undoLabel: 'Deshacer',
        onUndo: () => this.restoreSnapshot(prevSnapshot)
      });
    };

    if (this.hasBackend === false) {
      deleteLocally();
      return;
    }

    try {
      const res = await fetch(`/api/profiles/${encodeURIComponent(profileId)}`, { method: 'DELETE' });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          this.hasBackend = false;
          deleteLocally();
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const store = await res.json();
      this.hasBackend = true;
      this.ingestStore(store, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('JSON sincronizado', 'ok');
      this.onNotify(`Perfil "${targetName}" eliminado`, 'warn', {
        undoLabel: 'Deshacer',
        onUndo: () => this.restoreSnapshot(prevSnapshot)
      });
    } catch {
      this.hasBackend = false;
      deleteLocally();
    }
  }

  async resetPresets() {
    const prevSnapshot = { activeProfileId: this.state.profileId, profiles: cloneProfiles(this.profiles) };
    const resetLocally = () => {
      const customOnly = this.loadLocalCustomProfiles();
      const restored = { ...cloneProfiles(PRESET_PROFILES), ...customOnly };
      const nextActive = restored[this.state.profileId] ? this.state.profileId : 'graphite-lime';
      this.clearLocalState();
      if (this.customNameInput) this.customNameInput.value = '';
      this.ingestStore({ activeProfileId: nextActive, profiles: restored }, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('Prediseñados restaurados', 'ok');
      this.onNotify('Prediseñados restaurados (tus perfiles personalizados se conservaron).', 'info', {
        undoLabel: 'Deshacer',
        onUndo: () => this.restoreSnapshot(prevSnapshot)
      });
    };

    if (this.hasBackend === false) {
      resetLocally();
      return;
    }

    try {
      const res = await fetch('/api/profiles/reset', { method: 'POST' });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          this.hasBackend = false;
          resetLocally();
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const { store, previous } = await res.json();
      this.hasBackend = true;
      this.clearLocalState();
      if (this.customNameInput) this.customNameInput.value = '';
      this.ingestStore(store, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('Prediseñados restaurados', 'ok');
      this.onNotify('Prediseñados restaurados (tus perfiles personalizados se conservaron).', 'info', {
        undoLabel: 'Deshacer',
        onUndo: () => this.restoreSnapshot(previous)
      });
    } catch {
      this.hasBackend = false;
      resetLocally();
    }
  }

  async restoreSnapshot(snapshot) {
    const restoreLocally = () => {
      if (!snapshot || !snapshot.profiles) return;
      this.ingestStore(snapshot, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('Demo local', 'ok');
      this.onNotify('Perfiles anteriores restaurados', 'ok');
    };

    if (this.hasBackend === false) {
      restoreLocally();
      return;
    }

    try {
      const res = await fetch('/api/profiles/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ store: snapshot })
      });
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          this.hasBackend = false;
          restoreLocally();
          return;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      const store = await res.json();
      this.hasBackend = true;
      this.ingestStore(store, true);
      this.saveLocalCustomProfiles();
      this.setSyncStatus('JSON restaurado', 'ok');
      this.onNotify('Perfiles anteriores restaurados', 'ok');
    } catch {
      this.hasBackend = false;
      restoreLocally();
    }
  }

  updateToken(token, value) {
    this.state.tokens[token] = value;
    const preset = this.profiles[this.state.profileId];
    if (token === '--accent-primary' && (!preset || preset.ctaUsesAccent)) {
      this.state.tokens['--cta-solid-bg'] = value;
    }
    this.applyAll();
  }

  syncInputs() {
    EDITABLE_TOKENS.forEach((token) => {
      const pair = this.colorControls.get(token);
      if (!pair) return;
      const v = this.state.tokens[token] || '#000000';
      pair.colorInput.value = v;
      pair.hexInput.value = v;
    });
  }

  syncCollapse() {
    if (!this.collapseEl || !this.toggleBtn) return;
    this.collapseEl.setAttribute('data-collapsed', String(Boolean(this.state.collapsed)));
    this.toggleBtn.setAttribute('aria-expanded', String(!this.state.collapsed));
    this.toggleBtn.textContent = this.state.collapsed ? 'Editar tokens' : 'Ocultar editor';
  }

  applyAll() {
    const docRoot = document.documentElement;
    const tokens = this.state.tokens;

    Object.entries(tokens).forEach(([k, v]) => {
      docRoot.style.setProperty(k, v);
    });

    const accentHex = tokens['--accent-primary'];
    const accentLum = relativeLuminance(accentHex);
    const accentFg = accentLum > 0.35 ? '#0B0D12' : '#FFFFFF';
    const rgb = hexToRgb(accentHex) || { r: 199, g: 240, b: 0 };
    docRoot.style.setProperty('--accent-fg', accentFg);
    docRoot.style.setProperty('--accent-selection', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`);

    const ctaBg = tokens['--cta-solid-bg'] || accentHex;
    const ctaFg = relativeLuminance(ctaBg) > 0.35 ? '#0B0D12' : '#FFFFFF';
    docRoot.style.setProperty('--cta-solid-fg', ctaFg);

    docRoot.style.setProperty('--radius-base', `${this.state.radius}px`);
    docRoot.style.setProperty('--font-sans', FONT_STACKS[this.state.font] || FONT_STACKS.Inter);
    docRoot.setAttribute('data-density', this.state.density === 'compact' ? 'compact' : 'standard');
    docRoot.setAttribute('data-profile', this.state.profileId);
    docRoot.setAttribute('data-glass-cards', String(Boolean(this.state.glassCards)));
    const canvasLum = relativeLuminance(tokens['--bg-canvas']);
    docRoot.setAttribute('data-canvas-tone', canvasLum > 0.42 ? 'light' : 'dark');

    this.profileListEl?.querySelectorAll('[data-profile-btn]').forEach((btn) => {
      const isActive = btn.getAttribute('data-profile-btn') === this.state.profileId;
      btn.setAttribute('aria-pressed', String(isActive));
      const wrapper = btn.closest('.profile-chip--custom');
      if (wrapper) wrapper.setAttribute('aria-pressed', String(isActive));
    });
    this.root.querySelectorAll('[data-density-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-density-btn') === this.state.density));
    });
    this.root.querySelectorAll('[data-radius-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.getAttribute('data-radius-btn')) === this.state.radius));
    });
    this.root.querySelectorAll('[data-font-btn]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-font-btn') === this.state.font));
    });

    const activeLabel = document.getElementById('topbarProfileLabel');
    if (activeLabel) {
      activeLabel.textContent = this.profiles[this.state.profileId]?.label || this.state.profileId;
    }

    this.syncCollapse();
    this.renderContrastAudit();
    this.saveLocalState();
    this.onChange({ ...this.state, tokens: { ...tokens } });
  }

  renderContrastAudit() {
    if (!this.contrastGridEl) return;
    const t = this.state.tokens;
    const checks = [
      { name: 'Texto / Superficie', fg: t['--text-primary'], bg: t['--bg-surface'], min: 4.5 },
      { name: 'Borde / Superficie', fg: t['--border-control'], bg: t['--bg-surface'], min: 3.0 },
      { name: 'Acento / Superficie', fg: t['--accent-primary'], bg: t['--bg-surface'], min: 3.0 },
      { name: 'Estado OK', fg: t['--status-ok-fg'], bg: t['--status-ok-bg'], min: 4.5 },
      { name: 'Estado Warn', fg: t['--status-warn-fg'], bg: t['--status-warn-bg'], min: 4.5 },
      { name: 'Estado Err', fg: t['--status-err-fg'], bg: t['--status-err-bg'], min: 4.5 },
      { name: 'Estado Info', fg: t['--status-info-fg'], bg: t['--status-info-bg'], min: 4.5 },
      { name: 'Texto / Lienzo', fg: t['--text-primary'], bg: t['--bg-canvas'], min: 4.5 }
    ];

    this.contrastGridEl.innerHTML = checks.map((c) => {
      const ratio = wcagContrast(c.fg, c.bg);
      const lc = Math.round(Math.abs(apcaLc(c.fg, c.bg)));
      const level = ratio >= c.min ? 'pass' : ratio >= c.min - 0.6 ? 'warn' : 'fail';
      const label = level === 'pass' ? 'AA OK' : level === 'warn' ? 'Bajo' : 'Alerta';
      return `
        <div class="contrast-item">
          <div class="contrast-item__top">
            <span>${c.name}</span>
            <span class="contrast-badge ${level}">${label}</span>
          </div>
          <div class="contrast-item__val tnum">${ratio.toFixed(2)}:1 · Lc ${lc}</div>
        </div>
      `;
    }).join('');
  }

  getSurfaceColor() {
    return this.state.tokens['--bg-surface'];
  }

  buildExportCss() {
    const t = this.state.tokens;
    const accentLum = relativeLuminance(t['--accent-primary']);
    const accentFg = accentLum > 0.35 ? '#0B0D12' : '#FFFFFF';
    const rgb = hexToRgb(t['--accent-primary']) || { r: 199, g: 240, b: 0 };
    const lines = [
      ':root {',
      ...EDITABLE_TOKENS.map((k) => `  ${k}: ${t[k]};`),
      `  --accent-fg: ${accentFg};`,
      `  --accent-selection: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14);`,
      `  --cta-solid-bg: ${t['--cta-solid-bg']};`,
      `  --cta-solid-fg: ${relativeLuminance(t['--cta-solid-bg']) > 0.35 ? '#0B0D12' : '#FFFFFF'};`,
      `  --radius-base: ${this.state.radius}px;`,
      `  --density-scale: ${this.state.density === 'compact' ? '0.78' : '1'};`,
      `  --font-sans: ${FONT_STACKS[this.state.font]};`,
      '}'
    ];
    return lines.join('\n');
  }

  openExportModal() {
    const backdrop = document.getElementById('cssExportModal');
    const pre = document.getElementById('cssExportPre');
    if (!backdrop || !pre) return;
    pre.textContent = this.buildExportCss();
    backdrop.setAttribute('data-open', 'true');
  }
}
