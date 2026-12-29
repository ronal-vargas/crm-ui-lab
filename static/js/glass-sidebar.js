export class GlassSidebar {
  constructor(rootEl, { onNavigate, onFilterCategory, onAction, onToggle, onGlassChange, onNotify } = {}) {
    this.root = rootEl;
    this.onNavigate = onNavigate || (() => {});
    this.onFilterCategory = onFilterCategory || (() => {});
    this.onAction = onAction || (() => {});
    this.onToggle = onToggle || (() => {});
    this.onGlassChange = onGlassChange || (() => {});
    this.onNotify = onNotify || (() => {});

    this.state = {
      isExpanded: false,
      inMessagesView: false,
      isNightMode: false,
      isControlsOpen: true,
      activeNav: 'Catálogo (39)',
      messages: [
        { id: 1, initial: 'GA', name: 'Grupo Andino', time: '2m', preview: 'SLA final listo para firma', bg: '#C7F000', fg: '#0B0D12', unread: true },
        { id: 2, initial: 'ST', name: 'Solaris Tech', time: '8m', preview: 'Revisando licencias anuales', bg: '#FB923C', fg: '#0F172A', unread: true },
        { id: 3, initial: 'BM', name: 'Banco Meridiano', time: '1h', preview: 'Orden de compra aprobada', bg: '#818CF8', fg: '#FFFFFF', unread: true },
        { id: 4, initial: 'NL', name: 'Norte Logística', time: '3h', preview: 'Demo técnica confirmada', bg: '#38BDF8', fg: '#0F172A', unread: false }
      ]
    };

    this.sidebar = this.root.querySelector('#glassSidebar');
    this.collapsedView = this.root.querySelector('#collapsedView');
    this.expandedMainView = this.root.querySelector('#expandedMainView');
    this.messagesDrillView = this.root.querySelector('#messagesDrillView');
    this.searchInput = this.root.querySelector('#gsSearchInput');
    this.nightSwitch = this.root.querySelector('#gsNightSwitch');
    this.extTooltip = this.root.querySelector('#externalCollapsedTooltip');
    this.extTooltipLabel = this.root.querySelector('#extTooltipLabel');
    this.extTooltipBadge = this.root.querySelector('#extTooltipBadge');

    this.init();
  }

  init() {
    this.bindEvents();
    this.initCollapsedTooltips();
    this.renderMessages();
    this.syncViews();
  }

  bindEvents() {
    this.root.querySelector('#gsLogoCollapsed')?.addEventListener('click', () => this.expand());
    this.root.querySelector('#gsBrandHeader')?.addEventListener('click', () => this.collapse());
    this.root.querySelector('#gsSearchCollapsed')?.addEventListener('click', () => {
      this.expand();
      requestAnimationFrame(() => this.searchInput?.focus());
    });
    this.root.querySelector('#gsProfileCollapsed')?.addEventListener('click', () => this.expand());

    this.root.querySelectorAll('[data-nav-collapsed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-nav-collapsed');
        const cat = btn.getAttribute('data-cat');
        const action = btn.getAttribute('data-action');
        if (name === 'Mensajes CRM') {
          this.openMessages();
          return;
        }
        if (action) {
          this.onAction(action);
          this.setActiveNav(name);
          return;
        }
        if (cat) {
          this.onFilterCategory(cat);
        }
        this.setActiveNav(name);
        this.expand();
        if (name === 'Controles UI' && !this.state.isControlsOpen) {
          this.toggleControls();
        }
      });
    });

    this.root.querySelectorAll('.gs-nav-btn[data-nav-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-nav-item');
        const cat = btn.getAttribute('data-cat');
        const action = btn.getAttribute('data-action');
        if (name === 'Mensajes CRM') {
          this.openMessages();
          return;
        }
        if (action) {
          this.onAction(action);
          this.setActiveNav(name);
          return;
        }
        if (cat) {
          this.onFilterCategory(cat);
        }
        this.setActiveNav(name);
      });
    });

    this.root.querySelector('#gsControlsAccordionBtn')?.addEventListener('click', () => this.toggleControls());

    this.root.querySelectorAll('[data-sub-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = btn.getAttribute('data-sub-item');
        const cat = btn.getAttribute('data-sub-cat');
        if (cat) this.onFilterCategory(cat);
        this.setActiveSubItem(sub);
      });
    });

    this.root.querySelectorAll('[data-gs-night]').forEach((btn) => {
      btn.addEventListener('click', () => this.toggleNightMode());
    });

    this.root.querySelector('#gsMessagesBackBtn')?.addEventListener('click', () => this.closeMessages());
    this.root.querySelector('#gsMarkAllReadBtn')?.addEventListener('click', () => this.markAllRead());
    this.root.querySelector('#gsToggleComposerBtn')?.addEventListener('click', () => this.toggleComposer());
    this.root.querySelector('#gsCloseComposerBtn')?.addEventListener('click', () => this.toggleComposer(false));

    const form = this.root.querySelector('#gsNewMessageForm');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const sender = this.root.querySelector('#gsNewMsgSender').value.trim() || 'Mesa Comercial';
      const text = this.root.querySelector('#gsNewMsgText').value.trim();
      if (!text) return;
      this.addMessage(sender, text);
      this.root.querySelector('#gsNewMsgSender').value = '';
      this.root.querySelector('#gsNewMsgText').value = '';
      this.toggleComposer(false);
    });

    this.searchInput?.addEventListener('input', (e) => {
      const normalize = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const q = normalize(e.target.value.trim());
      let visible = 0;
      this.root.querySelectorAll('[data-gs-filter]').forEach((el) => {
        const key = normalize(el.getAttribute('data-gs-filter') || '');
        const show = !q || key.includes(q);
        el.hidden = !show;
        if (show) {
          visible += 1;
          if (q && key.includes('controles') && !this.state.isControlsOpen) this.toggleControls();
        }
      });
      const empty = this.root.querySelector('#gsEmptySearch');
      if (empty) empty.hidden = visible > 0;
    });

    document.addEventListener('keydown', (e) => {
      const key = typeof e.key === 'string' ? e.key : '';
      if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'b') {
        e.preventDefault();
        this.toggle();
      } else if (key === 'Escape' && this.state.inMessagesView) {
        this.closeMessages();
      }
    });
  }

  initCollapsedTooltips() {
    this.root.querySelectorAll('.gs-tip-trigger').forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (this.state.isExpanded) return;
        const label = btn.getAttribute('data-tooltip') || '';
        const badge = btn.getAttribute('data-badge') || '';
        const sbRect = this.sidebar.getBoundingClientRect();
        const bRect = btn.getBoundingClientRect();
        const centerTop = bRect.top - sbRect.top + bRect.height / 2;

        this.extTooltipLabel.textContent = label;
        if (badge && Number(badge) > 0) {
          this.extTooltipBadge.textContent = badge;
          this.extTooltipBadge.hidden = false;
          this.extTooltipBadge.className = label === 'Mensajes CRM' ? 'gs-tip-badge gs-tip-badge--accent' : 'gs-tip-badge';
        } else {
          this.extTooltipBadge.hidden = true;
        }
        this.extTooltip.style.top = `${centerTop}px`;
        this.extTooltip.style.opacity = '1';
        this.extTooltip.style.transform = 'translateY(-50%) translateX(0)';
      });

      btn.addEventListener('mouseleave', () => this.hideTooltip());
    });
  }

  hideTooltip() {
    this.extTooltip.style.opacity = '0';
    this.extTooltip.style.transform = 'translateY(-50%) translateX(-6px)';
  }

  syncViews() {
    if (!this.state.isExpanded) {
      this.sidebar.classList.remove('expanded');
      this.collapsedView.className = 'gs-view-layer gs-view-collapsed gs-view-active';
      this.expandedMainView.className = 'gs-view-layer gs-view-expanded gs-view-hidden-fade';
      this.messagesDrillView.className = 'gs-view-layer gs-view-messages gs-view-hidden-right';
    } else {
      this.sidebar.classList.add('expanded');
      this.hideTooltip();
      this.collapsedView.className = 'gs-view-layer gs-view-collapsed gs-view-hidden-fade';
      if (this.state.inMessagesView) {
        this.expandedMainView.className = 'gs-view-layer gs-view-expanded gs-view-hidden-left';
        this.messagesDrillView.className = 'gs-view-layer gs-view-messages gs-view-active';
      } else {
        this.expandedMainView.className = 'gs-view-layer gs-view-expanded gs-view-active';
        this.messagesDrillView.className = 'gs-view-layer gs-view-messages gs-view-hidden-right';
      }
    }
    this.onToggle(this.state.isExpanded);
  }

  toggle() {
    if (this.state.isExpanded) this.collapse();
    else this.expand();
  }

  expand() {
    this.state.isExpanded = true;
    this.state.inMessagesView = false;
    this.syncViews();
  }

  collapse() {
    this.state.isExpanded = false;
    this.state.inMessagesView = false;
    this.toggleComposer(false);
    this.syncViews();
  }

  openMessages() {
    this.state.isExpanded = true;
    this.state.inMessagesView = true;
    this.syncViews();
    this.onNavigate('Mensajes CRM');
  }

  closeMessages() {
    this.state.inMessagesView = false;
    this.toggleComposer(false);
    this.syncViews();
  }

  toggleControls() {
    this.state.isControlsOpen = !this.state.isControlsOpen;
    const submenu = this.root.querySelector('#gsControlsSubmenu');
    const chev = this.root.querySelector('#gsControlsChevron');
    submenu?.classList.toggle('closed', !this.state.isControlsOpen);
    if (chev) chev.style.transform = this.state.isControlsOpen ? 'rotate(0deg)' : 'rotate(180deg)';
  }

  setActiveNav(name) {
    this.state.activeNav = name;
    this.root.querySelectorAll('.gs-nav-btn[data-nav-item]').forEach((btn) => {
      btn.classList.toggle('gs-nav-active', btn.getAttribute('data-nav-item') === name);
    });
    this.root.querySelectorAll('[data-sub-item]').forEach((b) => b.classList.remove('is-active'));
    this.root.querySelectorAll('[data-nav-collapsed]').forEach((btn) => {
      btn.classList.toggle('gs-nav-active', btn.getAttribute('data-nav-collapsed') === name);
    });
    this.onNavigate(name);
  }

  setActiveSubItem(sub) {
    this.state.activeNav = `Controles UI / ${sub}`;
    this.root.querySelectorAll('.gs-nav-btn').forEach((btn) => btn.classList.remove('gs-nav-active'));
    this.root.querySelectorAll('[data-sub-item]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-sub-item') === sub);
    });
    this.onNavigate(`Controles UI / ${sub}`);
  }

  setGlassMode(enabled, silent = true) {
    this.state.isNightMode = Boolean(enabled);
    this.sidebar.classList.toggle('night-mode', this.state.isNightMode);
    this.nightSwitch?.classList.toggle('active', this.state.isNightMode);
    this.nightSwitch?.setAttribute('aria-checked', String(this.state.isNightMode));
    document.documentElement.setAttribute('data-glass-cards', String(this.state.isNightMode));
    if (!silent) {
      this.onGlassChange(this.state.isNightMode);
      this.onNotify(
        this.state.isNightMode ? 'Modo cristal aplicado a todas las tarjetas y sidebar' : 'Modo cristal desactivado',
        'info'
      );
    }
  }

  toggleNightMode() {
    this.setGlassMode(!this.state.isNightMode, false);
  }

  getUnreadCount() {
    return this.state.messages.filter((m) => m.unread).length;
  }

  addMessage(name, preview) {
    const palette = [
      { bg: '#C7F000', fg: '#0B0D12' },
      { bg: '#FB923C', fg: '#0F172A' },
      { bg: '#818CF8', fg: '#FFFFFF' },
      { bg: '#38BDF8', fg: '#0F172A' }
    ];
    const pick = palette[this.state.messages.length % palette.length];
    const words = name.trim().split(/\s+/);
    const initials = words.length > 1
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : (name.trim().slice(0, 2).toUpperCase() || 'MC');
    this.state.messages.unshift({
      id: Date.now() + Math.floor(Math.random() * 100),
      initial: initials,
      name,
      time: 'ahora',
      preview,
      bg: pick.bg,
      fg: pick.fg,
      unread: true
    });
    this.renderMessages();
  }

  markRead(id) {
    const item = this.state.messages.find((m) => m.id === id);
    if (item && item.unread) {
      item.unread = false;
      this.renderMessages();
    }
  }

  markAllRead() {
    this.state.messages.forEach((m) => { m.unread = false; });
    this.renderMessages();
  }

  toggleComposer(force) {
    const form = this.root.querySelector('#gsNewMessageForm');
    if (!form) return;
    const show = typeof force === 'boolean' ? force : form.hidden;
    form.hidden = !show;
    if (show) this.root.querySelector('#gsNewMsgSender')?.focus();
  }

  renderMessages() {
    const container = this.root.querySelector('#gsMessagesList');
    const unread = this.getUnreadCount();
    const sub = this.root.querySelector('#gsMessagesSubtitle');
    const markBtn = this.root.querySelector('#gsMarkAllReadBtn');
    const expBadge = this.root.querySelector('#gsExpandedMessagesBadge');
    const colDot = this.root.querySelector('#gsCollapsedMessagesDot');
    const colBtn = this.root.querySelector('#gsCollapsedMessagesBtn');

    if (sub) sub.textContent = unread > 0 ? `${unread} sin leer` : 'Todo al día';
    if (markBtn) markBtn.hidden = unread === 0;
    if (expBadge) {
      expBadge.textContent = String(unread);
      expBadge.hidden = unread === 0;
    }
    if (colDot) colDot.hidden = unread === 0;
    if (colBtn) colBtn.setAttribute('data-badge', unread > 0 ? String(unread) : '');

    if (!container) return;
    container.innerHTML = this.state.messages.map((m) => `
      <button type="button" class="gs-msg-card ${m.unread ? 'unread' : ''}" data-msg-id="${m.id}">
        <span class="gs-msg-avatar" style="background:${m.bg};color:${m.fg}">${escapeHtml(m.initial)}</span>
        <span class="gs-msg-meta">
          <span class="gs-msg-top">
            <span class="gs-msg-name">${escapeHtml(m.name)}</span>
            <span class="gs-msg-time">${escapeHtml(m.time)}</span>
          </span>
          <span class="gs-msg-bottom">
            <span class="gs-msg-preview">${escapeHtml(m.preview)}</span>
            ${m.unread ? '<span class="gs-accent-dot gs-accent-dot--inline"></span>' : ''}
          </span>
        </span>
      </button>
    `).join('');

    container.querySelectorAll('[data-msg-id]').forEach((el) => {
      el.addEventListener('click', () => this.markRead(Number(el.getAttribute('data-msg-id'))));
    });
  }
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
