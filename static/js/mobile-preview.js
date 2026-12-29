const DEVICES = {
  pixel: { label: 'Pixel 9 · 412×915', w: 412, h: 780 },
  iphone: { label: 'iPhone 16 Pro · 393×852', w: 393, h: 760 },
  compact: { label: 'Compacto · 360×780', w: 360, h: 700 },
  tablet: { label: 'Tablet · 768×1024', w: 720, h: 640 },
};

const state = {
  device: 'pixel',
  rotated: false,
  skin: 'vertix-glass',
  tab: 'catalog',
  section: 'overview',
  cat: 'ALL',
};

function updateClock() {
  const el = document.getElementById('mpClock');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

function showToast(msg) {
  const toast = document.getElementById('mpToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.dataset.open = 'true';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.dataset.open = 'false';
  }, 1900);
}

function applyDevice() {
  const phone = document.getElementById('mpPhone');
  const screen = document.getElementById('mpScreen');
  const meta = document.getElementById('mpDeviceMeta');
  if (!phone || !screen) return;

  const preset = DEVICES[state.device] || DEVICES.pixel;
  const w = state.rotated ? Math.min(preset.h, 780) : preset.w;
  const h = state.rotated ? preset.w : preset.h;
  phone.dataset.device = state.device;
  screen.style.setProperty('--phone-w', `${w}px`);
  screen.style.setProperty('--phone-h', `${h}px`);
  if (meta) {
    meta.textContent = `${preset.label}${state.rotated ? ' (Horizontal)' : ' (Vertical)'}`;
  }

  document.querySelectorAll('[data-device-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.deviceBtn === state.device));
  });
}

function buildFlutterUrl() {
  const params = new URLSearchParams({
    skin: state.skin,
    tab: state.tab,
    section: state.section,
    cat: state.cat,
  });
  return `./flutter-web/index.html#/app?${params.toString()}`;
}

function syncFlutterFrame() {
  const frame = document.getElementById('flutterPhoneFrame');
  const fullscreen = document.getElementById('mpFullscreenLink');
  const skinMeta = document.getElementById('mpSkinMeta');
  const url = buildFlutterUrl();

  if (frame) {
    try {
      const nextHash = `#/app?${new URLSearchParams({
        skin: state.skin,
        tab: state.tab,
        section: state.section,
        cat: state.cat,
      }).toString()}`;
      if (frame.contentWindow && frame.contentWindow.location && frame.contentWindow.location.pathname.includes('flutter-web')) {
        frame.contentWindow.location.hash = nextHash;
      } else {
        frame.src = url;
      }
    } catch {
      frame.src = url;
    }
  }
  if (fullscreen) fullscreen.href = url;
  if (skinMeta) skinMeta.textContent = `Skin: ${state.skin}`;
}

document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 30000);
  applyDevice();

  document.querySelectorAll('[data-device-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.device = btn.dataset.deviceBtn;
      applyDevice();
    });
  });

  document.getElementById('mpRotateBtn')?.addEventListener('click', (e) => {
    state.rotated = !state.rotated;
    e.currentTarget.setAttribute('aria-pressed', String(state.rotated));
    applyDevice();
  });

  document.querySelectorAll('[data-skin-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.skin = btn.dataset.skinBtn;
      document.querySelectorAll('[data-skin-btn]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      syncFlutterFrame();
    });
  });

  document.querySelectorAll('[data-jump-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [tab, section, cat] = btn.dataset.jumpBtn.split(':');
      state.tab = tab || 'catalog';
      state.section = section || 'overview';
      state.cat = cat || 'ALL';
      document.querySelectorAll('[data-jump-btn]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      syncFlutterFrame();
    });
  });

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        showToast('Código copiado al portapapeles');
      } catch {
        showToast('Copia manualmente el bloque de código');
      }
    });
  });
});
