const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const DEFAULT_MESH = ['#2BFF4F', '#00B3FF', '#7A5CFF', '#FF5AA0'];
const BG_COLLAPSE_KEY = 'crm_ui_lab_bg_collapse_v1';

const BG_LABELS = {
  none: 'Desactivado',
  mesh: '01 · Mesh',
  aurora: '02 · Aurora',
  image: '03 · Imagen',
  dither: '04 · Dithering',
  dots: '05 · Puntos',
  spatial: '06 · Espacial'
};

export function createDefaultBgConfig() {
  return {
    meshColors: [...DEFAULT_MESH],
    aurora: { playing: true, speed: 7, opacity: 62, mode: 'wave' },
    image: { url: '', name: '', opacity: 55, blur: 0, fit: 'cover' },
    dither: { useBrand: true, color1: '#0B0D12', color2: '#C7F000', pixelSize: 3 },
    spatial: { scene: 'sunlit', veil: 18, blur: 0 }
  };
}

function normalizeHex(val) {
  if (typeof val !== 'string') return null;
  const clean = val.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean.split('').map((c) => c + c).join('')}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean}`.toUpperCase();
  }
  return null;
}

function parseHexColor(hex, fallback = [11, 13, 18]) {
  const n = normalizeHex(hex);
  if (!n) return fallback;
  return [
    parseInt(n.slice(1, 3), 16),
    parseInt(n.slice(3, 5), 16),
    parseInt(n.slice(5, 7), 16)
  ];
}

function readBrandColors() {
  const styles = getComputedStyle(document.documentElement);
  const bg = normalizeHex(styles.getPropertyValue('--bg-canvas')) || '#0B0D12';
  const accent = normalizeHex(styles.getPropertyValue('--accent-primary')) || '#C7F000';
  return { bg, accent };
}

export class BayerDitherBackground {
  constructor(canvasEl, { pixelSize = 3, isPreview = false } = {}) {
    this.canvas = canvasEl;
    this.ctx = canvasEl?.getContext('2d') || null;
    this.pixelSize = pixelSize;
    this.isPreview = isPreview;
    this.useBrand = true;
    this.color1 = '#0B0D12';
    this.color2 = '#C7F000';
    this.render();
  }

  setPixelSize(size) {
    this.pixelSize = Math.max(2, Math.min(8, Number(size) || 3));
    this.render();
  }

  setColors({ useBrand, color1, color2 }) {
    if (typeof useBrand === 'boolean') this.useBrand = useBrand;
    if (normalizeHex(color1)) this.color1 = normalizeHex(color1);
    if (normalizeHex(color2)) this.color2 = normalizeHex(color2);
    this.render();
  }

  render() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(120, Math.round(rect.width || (this.isPreview ? 280 : window.innerWidth)));
    const cssH = Math.max(64, Math.round(rect.height || (this.isPreview ? 112 : Math.round(window.innerHeight * 0.6))));
    const w = Math.max(40, Math.ceil(cssW / this.pixelSize));
    const h = Math.max(24, Math.ceil(cssH / this.pixelSize));

    this.canvas.width = w;
    this.canvas.height = h;

    const brand = readBrandColors();
    const c1 = parseHexColor(this.useBrand ? brand.bg : this.color1, [11, 13, 18]);
    const c2 = parseHexColor(this.useBrand ? brand.accent : this.color2, [199, 240, 0]);
    const img = this.ctx.createImageData(w, h);
    const data = img.data;

    for (let y = 0; y < h; y += 1) {
      const ny = y / Math.max(1, h - 1);
      for (let x = 0; x < w; x += 1) {
        const nx = x / Math.max(1, w - 1);
        const dx = nx - 0.5;
        const dy = ny - 0.14;
        const radial = 1 - Math.min(1, Math.sqrt(dx * dx * 1.4 + dy * dy * 1.8));
        const t = Math.max(0, Math.min(1, radial * (this.isPreview ? 0.96 : 0.78)));
        const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
        const pick = t > threshold ? c2 : c1;
        const idx = (y * w + x) * 4;
        data[idx] = pick[0];
        data[idx + 1] = pick[1];
        data[idx + 2] = pick[2];
        data[idx + 3] = 255;
      }
    }

    this.ctx.putImageData(img, 0, 0);
  }
}

export class InteractiveDotGrid {
  constructor(canvasEl, { scopeEl = window, spacing = 26, radius = 140, baseSize = 1.6, maxSize = 4.6, isPreview = false } = {}) {
    this.canvas = canvasEl;
    this.ctx = canvasEl?.getContext('2d') || null;
    this.scopeEl = scopeEl;
    this.spacing = spacing;
    this.radius = radius;
    this.baseSize = baseSize;
    this.maxSize = maxSize;
    this.isPreview = isPreview;
    this.dots = [];
    this.pointer = { x: -9999, y: -9999, active: false };
    this.rafId = null;
    this.colors = readBrandColors();
    this.accentRgb = parseHexColor(this.colors.accent, [199, 240, 0]);
    this.isLight = false;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.refreshColors();
    this.resize();

    const updatePoint = (clientX, clientY) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer.x = clientX - r.left;
      this.pointer.y = clientY - r.top;
      this.pointer.active = true;
      this.kick();
    };
    const clearPoint = () => {
      this.pointer.active = false;
      this.kick();
    };

    this.scopeEl.addEventListener('pointermove', (e) => updatePoint(e.clientX, e.clientY), { passive: true });
    this.scopeEl.addEventListener('pointerleave', clearPoint, { passive: true });
    this.scopeEl.addEventListener('touchstart', (e) => {
      if (e.touches[0]) updatePoint(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    this.scopeEl.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updatePoint(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    this.scopeEl.addEventListener('touchend', clearPoint, { passive: true });
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  refreshColors() {
    this.colors = readBrandColors();
    this.accentRgb = parseHexColor(this.colors.accent, [199, 240, 0]);
    this.isLight = document.documentElement.getAttribute('data-canvas-tone') === 'light';
    this.draw();
  }

  resize() {
    if (!this.canvas || !this.ctx) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(100, Math.round(rect.width || (this.isPreview ? 280 : window.innerWidth)));
    const h = Math.max(80, Math.round(rect.height || (this.isPreview ? 112 : window.innerHeight)));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.dots = [];
    const offsetX = (w % this.spacing) / 2;
    const offsetY = (h % this.spacing) / 2;
    for (let y = offsetY + this.spacing / 2; y < h; y += this.spacing) {
      for (let x = offsetX + this.spacing / 2; x < w; x += this.spacing) {
        this.dots.push({ x, y, energy: 0 });
      }
    }
    this.draw();
  }

  kick() {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => this.tick());
  }

  tick() {
    let moving = false;
    const rSq = this.radius * this.radius;
    const ease = this.reducedMotion ? 0.5 : 0.14;

    for (let i = 0; i < this.dots.length; i += 1) {
      const dot = this.dots[i];
      let target = 0;
      if (this.pointer.active) {
        const dx = dot.x - this.pointer.x;
        const dy = dot.y - this.pointer.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < rSq) target = 1 - Math.sqrt(dSq) / this.radius;
      }
      const delta = target - dot.energy;
      if (Math.abs(delta) > 0.008) {
        dot.energy += delta * ease;
        moving = true;
      } else {
        dot.energy = target;
      }
    }

    this.draw();
    if (moving) this.rafId = requestAnimationFrame(() => this.tick());
    else this.rafId = null;
  }

  draw() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);
    const baseRgb = this.isLight ? [15, 23, 42] : [203, 213, 225];
    const baseAlpha = this.isLight ? 0.18 : 0.22;
    const [ar, ag, ab] = this.accentRgb;

    for (let i = 0; i < this.dots.length; i += 1) {
      const dot = this.dots[i];
      const e = dot.energy;
      const r = this.baseSize + (this.maxSize - this.baseSize) * e;
      const cr = Math.round(baseRgb[0] + (ar - baseRgb[0]) * e);
      const cg = Math.round(baseRgb[1] + (ag - baseRgb[1]) * e);
      const cb = Math.round(baseRgb[2] + (ab - baseRgb[2]) * e);
      const alpha = Math.min(0.95, baseAlpha + (0.95 - baseAlpha) * e);

      this.ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
      this.ctx.beginPath();
      this.ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}

export class BackgroundManager {
  constructor({ onChange, onNotify } = {}) {
    this.onChange = onChange || (() => {});
    this.onNotify = onNotify || (() => {});
    this.activeBg = 'none';
    this.localObjectUrl = null;
    this.config = createDefaultBgConfig();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.config.aurora.playing = false;
    }

    this.collapseEl = document.getElementById('bgStudioCollapse');
    this.togglePanelBtn = document.getElementById('bgStudioToggleBtn');
    this.activeBadge = document.getElementById('bgActiveBadge');

    this.layers = {
      mesh: document.getElementById('bgLayerMesh'),
      aurora: document.getElementById('bgLayerAurora'),
      image: document.getElementById('bgLayerImage'),
      dither: document.getElementById('bgLayerDither'),
      dots: document.getElementById('bgLayerDots'),
      spatial: document.getElementById('bgLayerSpatial')
    };

    this.ditherHero = new BayerDitherBackground(document.getElementById('bgDitherCanvas'), { pixelSize: 4 });
    this.ditherPreview = new BayerDitherBackground(document.getElementById('bgPreviewDitherCanvas'), { pixelSize: 3, isPreview: true });

    this.dotsHero = new InteractiveDotGrid(document.getElementById('bgDotsCanvas'), {
      scopeEl: window,
      spacing: 28,
      radius: 170,
      baseSize: 1.5,
      maxSize: 4.5
    });
    this.dotsPreview = new InteractiveDotGrid(document.getElementById('bgPreviewDotsCanvas'), {
      scopeEl: document.getElementById('bgPreviewDotsStage') || window,
      spacing: 18,
      radius: 85,
      baseSize: 1.4,
      maxSize: 4.2,
      isPreview: true
    });

    this.init();
  }

  init() {
    let collapsed = false;
    try {
      collapsed = localStorage.getItem(BG_COLLAPSE_KEY) === 'true';
    } catch {
      /* ignore */
    }
    this.setCollapsed(collapsed);

    this.togglePanelBtn?.addEventListener('click', () => {
      const next = this.collapseEl?.getAttribute('data-collapsed') !== 'true';
      this.setCollapsed(next);
      try { localStorage.setItem(BG_COLLAPSE_KEY, String(next)); } catch { /* ignore */ }
      if (!next) {
        requestAnimationFrame(() => {
          this.ditherPreview.render();
          this.dotsPreview.resize();
        });
      }
    });

    document.querySelectorAll('[data-bg-pick], [data-bg-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bg = btn.getAttribute('data-bg-pick') || btn.getAttribute('data-bg-toggle');
        const next = bg === 'none' ? 'none' : (this.activeBg === bg ? 'none' : bg);
        if (next === 'image' && !this.config.image.url) {
          this.onNotify('Adjunta primero una imagen personalizada en la tarjeta 03.', 'warn');
          document.getElementById('bgImageInput')?.click();
          return;
        }
        this.setBackground(next, false);
        this.onNotify(next === 'none' ? 'Fondo desactivado' : `Fondo activo: ${BG_LABELS[next]}`, 'ok');
      });
    });

    this.bindMeshControls();
    this.bindAuroraControls();
    this.bindImageControls();
    this.bindDitherControls();
    this.bindSpatialControls();

    window.addEventListener('resize', () => {
      this.ditherHero.render();
      this.ditherPreview.render();
    }, { passive: true });

    this.applyCssVars();
    this.syncUI();
  }

  setCollapsed(collapsed) {
    if (!this.collapseEl || !this.togglePanelBtn) return;
    this.collapseEl.setAttribute('data-collapsed', String(Boolean(collapsed)));
    this.togglePanelBtn.setAttribute('aria-expanded', String(!collapsed));
    this.togglePanelBtn.textContent = collapsed ? 'Editar backgrounds' : 'Ocultar backgrounds';
  }

  expandPanel() {
    this.setCollapsed(false);
    try { localStorage.setItem(BG_COLLAPSE_KEY, 'false'); } catch { /* ignore */ }
    requestAnimationFrame(() => {
      this.ditherPreview.render();
      this.dotsPreview.resize();
    });
  }

  bindMeshControls() {
    document.querySelectorAll('[data-mesh-color]').forEach((input) => {
      const idx = Number(input.dataset.meshColor);
      const hex = document.querySelector(`[data-mesh-hex="${idx}"]`);
      input.addEventListener('input', () => {
        const norm = normalizeHex(input.value);
        if (!norm) return;
        this.config.meshColors[idx] = norm;
        if (hex) hex.value = norm;
        this.applyCssVars();
        this.emitChange();
      });
      hex?.addEventListener('input', () => {
        const norm = normalizeHex(hex.value);
        if (!norm) return;
        this.config.meshColors[idx] = norm;
        input.value = norm;
        this.applyCssVars();
        this.emitChange();
      });
      hex?.addEventListener('blur', () => {
        hex.value = this.config.meshColors[idx];
      });
    });

    document.getElementById('meshResetBtn')?.addEventListener('click', () => {
      this.config.meshColors = [...DEFAULT_MESH];
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
      this.onNotify('Colores Mesh restablecidos', 'info');
    });
  }

  bindAuroraControls() {
    const playBtn = document.getElementById('auroraPlayBtn');
    const speedRange = document.getElementById('auroraSpeedRange');
    const opacityRange = document.getElementById('auroraOpacityRange');

    playBtn?.addEventListener('click', () => {
      this.config.aurora.playing = !this.config.aurora.playing;
      if (this.activeBg !== 'aurora' && this.config.aurora.playing) {
        this.activeBg = 'aurora';
      }
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    speedRange?.addEventListener('input', () => {
      this.config.aurora.speed = Number(speedRange.value);
      this.config.aurora.playing = true;
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    opacityRange?.addEventListener('input', () => {
      this.config.aurora.opacity = Number(opacityRange.value);
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    document.querySelectorAll('[data-aurora-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.config.aurora.mode = btn.dataset.auroraMode;
        this.applyCssVars();
        this.syncUI();
        this.emitChange();
      });
    });
  }

  bindImageControls() {
    const dropzone = document.getElementById('bgImageDropzone');
    const input = document.getElementById('bgImageInput');
    const uploadBtn = document.getElementById('bgImageUploadBtn');
    const clearBtn = document.getElementById('bgImageClearBtn');
    const opacityRange = document.getElementById('bgImageOpacityRange');
    const blurRange = document.getElementById('bgImageBlurRange');

    const applyLocalImage = (file) => new Promise((resolve, reject) => {
      if (file.size <= 1.5 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
        reader.readAsDataURL(file);
      } else {
        if (this.localObjectUrl) URL.revokeObjectURL(this.localObjectUrl);
        this.localObjectUrl = URL.createObjectURL(file);
        resolve(this.localObjectUrl);
      }
    });

    const handleFile = async (file) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        this.onNotify('Selecciona un archivo de imagen válido.', 'err');
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        this.onNotify('La imagen supera el máximo permitido (15 MB).', 'warn');
        return;
      }
      try {
        const res = await fetch('/api/backgrounds/upload', {
          method: 'POST',
          headers: {
            'Content-Type': file.type || 'application/octet-stream',
            'X-File-Name': encodeURIComponent(file.name)
          },
          body: await file.arrayBuffer()
        });
        if (!res.ok) {
          if (res.status === 404 || res.status === 405) {
            const url = await applyLocalImage(file);
            this.config.image.url = url;
            this.config.image.name = file.name;
            this.activeBg = 'image';
            this.applyCssVars();
            this.syncUI();
            this.emitChange();
            this.onNotify(`Imagen aplicada en navegador: ${file.name}`, 'ok');
            return;
          }
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || `HTTP ${res.status}`);
        }
        const data = await res.json();
        this.config.image.url = data.url;
        this.config.image.name = data.name || file.name;
        this.activeBg = 'image';
        this.applyCssVars();
        this.syncUI();
        this.emitChange();
        this.onNotify(`Imagen cargada: ${this.config.image.name}`, 'ok');
      } catch {
        try {
          const url = await applyLocalImage(file);
          this.config.image.url = url;
          this.config.image.name = file.name;
          this.activeBg = 'image';
          this.applyCssVars();
          this.syncUI();
          this.emitChange();
          this.onNotify(`Imagen aplicada en navegador: ${file.name}`, 'ok');
        } catch (localErr) {
          this.onNotify(`Error al cargar imagen: ${localErr.message}`, 'err');
        }
      }
    };

    dropzone?.addEventListener('click', () => input?.click());
    uploadBtn?.addEventListener('click', () => input?.click());
    dropzone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.setAttribute('data-dragover', 'true');
    });
    ['dragleave', 'drop'].forEach((ev) => {
      dropzone?.addEventListener(ev, () => dropzone.setAttribute('data-dragover', 'false'));
    });
    dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
    });
    input?.addEventListener('change', () => {
      if (input.files?.[0]) handleFile(input.files[0]);
      input.value = '';
    });

    clearBtn?.addEventListener('click', () => {
      this.config.image.url = '';
      this.config.image.name = '';
      if (this.activeBg === 'image') this.activeBg = 'none';
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
      this.onNotify('Imagen personalizada eliminada', 'info');
    });

    opacityRange?.addEventListener('input', () => {
      this.config.image.opacity = Number(opacityRange.value);
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    blurRange?.addEventListener('input', () => {
      this.config.image.blur = Number(blurRange.value);
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    document.querySelectorAll('[data-img-fit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.config.image.fit = btn.dataset.imgFit;
        this.applyCssVars();
        this.syncUI();
        this.emitChange();
      });
    });
  }

  bindDitherControls() {
    const c1 = document.getElementById('ditherColor1');
    const h1 = document.getElementById('ditherHex1');
    const c2 = document.getElementById('ditherColor2');
    const h2 = document.getElementById('ditherHex2');
    const brandBtn = document.getElementById('ditherSyncBrandBtn');

    const setCustom = (which, rawVal, syncInput) => {
      const norm = normalizeHex(rawVal);
      if (!norm) return;
      this.config.dither.useBrand = false;
      this.config.dither[which] = norm;
      if (syncInput) {
        if (which === 'color1' && c1) c1.value = norm;
        if (which === 'color1' && h1) h1.value = norm;
        if (which === 'color2' && c2) c2.value = norm;
        if (which === 'color2' && h2) h2.value = norm;
      }
      this.applyDitherColors();
      this.syncUI();
      this.emitChange();
    };

    c1?.addEventListener('input', () => setCustom('color1', c1.value, true));
    h1?.addEventListener('input', () => setCustom('color1', h1.value, true));
    h1?.addEventListener('blur', () => { h1.value = this.config.dither.useBrand ? readBrandColors().bg : this.config.dither.color1; });
    c2?.addEventListener('input', () => setCustom('color2', c2.value, true));
    h2?.addEventListener('input', () => setCustom('color2', h2.value, true));
    h2?.addEventListener('blur', () => { h2.value = this.config.dither.useBrand ? readBrandColors().accent : this.config.dither.color2; });

    brandBtn?.addEventListener('click', () => {
      this.config.dither.useBrand = !this.config.dither.useBrand;
      if (!this.config.dither.useBrand) {
        const b = readBrandColors();
        this.config.dither.color1 = b.bg;
        this.config.dither.color2 = b.accent;
      }
      this.applyDitherColors();
      this.syncUI();
      this.emitChange();
    });

    document.querySelectorAll('[data-dither-px]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.config.dither.pixelSize = Number(btn.dataset.ditherPx);
        this.ditherHero.setPixelSize(this.config.dither.pixelSize + 1);
        this.ditherPreview.setPixelSize(this.config.dither.pixelSize);
        this.syncUI();
        this.emitChange();
      });
    });
  }

  bindSpatialControls() {
    document.querySelectorAll('[data-spatial-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.config.spatial.scene = btn.dataset.spatialScene;
        this.activeBg = 'spatial';
        this.applyCssVars();
        this.syncUI();
        this.emitChange();
      });
    });

    const veilRange = document.getElementById('spatialVeilRange');
    const blurRange = document.getElementById('spatialBlurRange');

    veilRange?.addEventListener('input', () => {
      this.config.spatial.veil = Number(veilRange.value);
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });

    blurRange?.addEventListener('input', () => {
      this.config.spatial.blur = Number(blurRange.value);
      this.applyCssVars();
      this.syncUI();
      this.emitChange();
    });
  }

  getConfig() {
    return {
      meshColors: [...this.config.meshColors],
      aurora: { ...this.config.aurora },
      image: { ...this.config.image },
      dither: { ...this.config.dither },
      spatial: { ...this.config.spatial }
    };
  }

  applyConfig(bg, bgConfig, silent = true) {
    const valid = ['none', 'mesh', 'aurora', 'image', 'dither', 'dots', 'spatial'];
    this.activeBg = valid.includes(bg) ? bg : 'none';
    if (bgConfig && typeof bgConfig === 'object') {
      const def = createDefaultBgConfig();
      this.config = {
        meshColors: Array.isArray(bgConfig.meshColors) && bgConfig.meshColors.length === 4
          ? bgConfig.meshColors.map((c, i) => normalizeHex(c) || def.meshColors[i])
          : def.meshColors,
        aurora: { ...def.aurora, ...(bgConfig.aurora || {}) },
        image: { ...def.image, ...(bgConfig.image || {}) },
        dither: { ...def.dither, ...(bgConfig.dither || {}) },
        spatial: { ...def.spatial, ...(bgConfig.spatial || {}) }
      };
    }
    this.applyCssVars();
    this.applyDitherColors();
    this.ditherHero.setPixelSize((this.config.dither.pixelSize || 3) + 1);
    this.ditherPreview.setPixelSize(this.config.dither.pixelSize || 3);
    this.syncUI();
    if (!silent) this.emitChange();
  }

  setBackground(bg, silent = true) {
    const valid = ['none', 'mesh', 'aurora', 'image', 'dither', 'dots', 'spatial'];
    this.activeBg = valid.includes(bg) ? bg : 'none';
    this.syncUI();
    if (this.activeBg === 'dither') this.ditherHero.render();
    if (this.activeBg === 'dots') this.dotsHero.resize();
    if (!silent) this.emitChange();
  }

  applyDitherColors() {
    this.ditherHero.setColors(this.config.dither);
    this.ditherPreview.setColors(this.config.dither);
  }

  applyCssVars() {
    const root = document.documentElement.style;
    this.config.meshColors.forEach((c, i) => root.setProperty(`--mesh-c${i + 1}`, c));

    root.setProperty('--aurora-speed', `${this.config.aurora.speed}s`);
    root.setProperty('--aurora-opacity', String((this.config.aurora.opacity / 100).toFixed(2)));
    root.setProperty('--aurora-play', this.config.aurora.playing ? 'running' : 'paused');
    document.documentElement.setAttribute('data-aurora-mode', this.config.aurora.mode || 'wave');

    const imgUrl = this.config.image.url;
    root.setProperty('--custom-bg-image', imgUrl ? `url("${imgUrl}")` : 'none');
    root.setProperty('--custom-bg-opacity', String((this.config.image.opacity / 100).toFixed(2)));
    root.setProperty('--custom-bg-blur', `${this.config.image.blur}px`);
    const fit = this.config.image.fit || 'cover';
    if (fit === 'repeat') {
      root.setProperty('--custom-bg-fit', 'auto');
      root.setProperty('--custom-bg-repeat', 'repeat');
    } else {
      root.setProperty('--custom-bg-fit', fit);
      root.setProperty('--custom-bg-repeat', 'no-repeat');
    }

    const sp = this.config.spatial || { scene: 'sunlit', veil: 18, blur: 0 };
    document.documentElement.setAttribute('data-spatial-scene', sp.scene || 'sunlit');
    root.setProperty('--spatial-veil', String(((sp.veil ?? 18) / 100).toFixed(2)));
    root.setProperty('--spatial-blur', `${sp.blur ?? 0}px`);
  }

  refreshThemeColors() {
    this.applyDitherColors();
    this.dotsHero.refreshColors();
    this.dotsPreview.refreshColors();
    this.syncDitherInputs();
  }

  syncDitherInputs() {
    const brand = readBrandColors();
    const eff1 = this.config.dither.useBrand ? brand.bg : this.config.dither.color1;
    const eff2 = this.config.dither.useBrand ? brand.accent : this.config.dither.color2;
    const c1 = document.getElementById('ditherColor1');
    const h1 = document.getElementById('ditherHex1');
    const c2 = document.getElementById('ditherColor2');
    const h2 = document.getElementById('ditherHex2');
    if (c1) c1.value = eff1;
    if (h1) h1.value = eff1;
    if (c2) c2.value = eff2;
    if (h2) h2.value = eff2;
    const brandBtn = document.getElementById('ditherSyncBrandBtn');
    if (brandBtn) brandBtn.setAttribute('aria-pressed', String(this.config.dither.useBrand));
  }

  syncUI() {
    Object.entries(this.layers).forEach(([key, el]) => {
      if (el) el.setAttribute('data-active', String(this.activeBg === key));
    });
    document.documentElement.setAttribute('data-active-bg', this.activeBg);
    if (this.activeBadge) {
      this.activeBadge.textContent = BG_LABELS[this.activeBg] || 'Desactivado';
      this.activeBadge.className = this.activeBg === 'none' ? 'delta-pill info' : 'delta-pill ok';
    }

    document.querySelectorAll('[data-bg-pick]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-bg-pick') === this.activeBg));
    });
    document.querySelectorAll('[data-bg-toggle]').forEach((btn) => {
      const isOn = btn.getAttribute('data-bg-toggle') === this.activeBg;
      btn.setAttribute('aria-pressed', String(isOn));
      btn.textContent = isOn ? 'Desactivar' : 'Activar';
      btn.classList.toggle('crm-btn--outline', !isOn);
    });
    document.querySelectorAll('.bg-module-card[data-bg-card]').forEach((card) => {
      card.setAttribute('data-selected', String(card.dataset.bgCard === this.activeBg));
    });

    this.config.meshColors.forEach((c, idx) => {
      const ci = document.querySelector(`[data-mesh-color="${idx}"]`);
      const hi = document.querySelector(`[data-mesh-hex="${idx}"]`);
      if (ci) ci.value = c;
      if (hi) hi.value = c;
    });

    const playBtn = document.getElementById('auroraPlayBtn');
    if (playBtn) {
      playBtn.textContent = this.config.aurora.playing ? '⏸ Pausar' : '▶ Reproducir';
      playBtn.setAttribute('aria-pressed', String(this.config.aurora.playing));
    }
    const sVal = document.getElementById('auroraSpeedVal');
    const sRange = document.getElementById('auroraSpeedRange');
    if (sVal) sVal.textContent = `${this.config.aurora.speed}s`;
    if (sRange) sRange.value = String(this.config.aurora.speed);
    const oVal = document.getElementById('auroraOpacityVal');
    const oRange = document.getElementById('auroraOpacityRange');
    if (oVal) oVal.textContent = `${this.config.aurora.opacity}%`;
    if (oRange) oRange.value = String(this.config.aurora.opacity);
    document.querySelectorAll('[data-aurora-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.auroraMode === this.config.aurora.mode));
    });

    const dropLabel = document.getElementById('bgImageDropLabel');
    const clearBtn = document.getElementById('bgImageClearBtn');
    if (dropLabel) {
      dropLabel.textContent = this.config.image.url
        ? (this.config.image.name || 'Imagen cargada')
        : 'Adjuntar o soltar imagen';
    }
    if (clearBtn) clearBtn.hidden = !this.config.image.url;
    const imgOpVal = document.getElementById('bgImageOpacityVal');
    const imgOpRange = document.getElementById('bgImageOpacityRange');
    if (imgOpVal) imgOpVal.textContent = `${this.config.image.opacity}%`;
    if (imgOpRange) imgOpRange.value = String(this.config.image.opacity);
    const imgBlurVal = document.getElementById('bgImageBlurVal');
    const imgBlurRange = document.getElementById('bgImageBlurRange');
    if (imgBlurVal) imgBlurVal.textContent = `${this.config.image.blur}px`;
    if (imgBlurRange) imgBlurRange.value = String(this.config.image.blur);
    document.querySelectorAll('[data-img-fit]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.imgFit === this.config.image.fit));
    });

    this.syncDitherInputs();
    document.querySelectorAll('[data-dither-px]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.ditherPx) === this.config.dither.pixelSize));
    });

    const sp = this.config.spatial || { scene: 'sunlit', veil: 18, blur: 0 };
    const spPreview = document.getElementById('bgPreviewSpatialScene');
    if (spPreview) spPreview.setAttribute('data-preview-scene', sp.scene || 'sunlit');
    document.querySelectorAll('[data-spatial-scene]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.spatialScene === (sp.scene || 'sunlit')));
    });
    const spVeilVal = document.getElementById('spatialVeilVal');
    const spVeilRange = document.getElementById('spatialVeilRange');
    if (spVeilVal) spVeilVal.textContent = `${sp.veil ?? 18}%`;
    if (spVeilRange) spVeilRange.value = String(sp.veil ?? 18);
    const spBlurVal = document.getElementById('spatialBlurVal');
    const spBlurRange = document.getElementById('spatialBlurRange');
    if (spBlurVal) spBlurVal.textContent = `${sp.blur ?? 0}px`;
    if (spBlurRange) spBlurRange.value = String(sp.blur ?? 0);
  }

  emitChange() {
    this.onChange({ background: this.activeBg, bgConfig: this.getConfig() });
  }
}
