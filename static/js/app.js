import { ThemeStudio } from './theme-studio.js';
import { GlassSidebar } from './glass-sidebar.js';
import { BackgroundManager } from './backgrounds.js';
import {
  LateValidationInput,
  MaskedCurrencyInput,
  MaskedPhoneInput,
  CredentialInput,
  GlobalShortcutSearch,
  Stepper,
  RangeSlider,
  AutoGrowTextarea,
  SwitchToggle,
  TriStateCheckbox,
  RadioPills,
  SegmentedControl,
  ClassicRadioGroup,
  MultiFilterPills,
  DynamicChips
} from './controls-inputs.js';
import {
  DropdownSelect,
  Listbox,
  Combobox,
  DateTimePicker,
  ColorSwatchPicker,
  FileDropZone
} from './controls-pickers.js';
import {
  SmartTooltipGroup,
  SplitButton,
  AsyncButton,
  ProgressShowcase,
  QuotaMeter,
  SkeletonToggle,
  Sparkline,
  MicroBarChart,
  BulletComplianceCard,
  KanbanDealCard,
  InlineDataTable,
  Accordion,
  SlidingTabs
} from './controls-actions-data.js';
import {
  ToastManager,
  ContextMenu,
  MessageModal,
  SlideOverDrawer
} from './controls-overlays.js';
import {
  AiCommandOrbBar,
  RadialSpotlightKpis,
  HatchedCashFlowChart,
  SplitQuotaMeter,
  CorporateCard3D,
  SpatialFloatingDock
} from './controls-spatial.js';
import {
  TapedStickyNotesBoard,
  PinnedCorkIndexCards,
  LegalPadTaskSheet,
  CrmSchedulePlanner
} from './controls-tactile-schedule.js';

const INITIAL_DEALS = [
  { id: 'd1', account: 'Grupo Andino', stage: 'Negociación', amount: 42800, closeDate: '2026-12-30', owner: 'Ronal Vargas', notes: 'Revisar SLA final de migración.' },
  { id: 'd2', account: 'Solaris Tech', stage: 'Propuesta', amount: 28500, closeDate: '2027-01-12', owner: 'Elena Rivas', notes: 'Incluye licencias anuales.' },
  { id: 'd3', account: 'Banco Meridiano', stage: 'Ganado', amount: 64000, closeDate: '2026-12-19', owner: 'Carlos Mena', notes: 'Contrato firmado por dirección.' },
  { id: 'd4', account: 'Norte Logística', stage: 'Calificado', amount: 19200, closeDate: '2027-01-24', owner: 'Ana Beltrán', notes: 'Demo técnica agendada.' },
  { id: 'd5', account: 'Clínica Aurora', stage: 'Prospecto', amount: 12400, closeDate: '2027-02-04', owner: 'Luis Pardo', notes: 'Primer contacto vía inbound.' },
  { id: 'd6', account: 'Vega Retail', stage: 'Negociación', amount: 35600, closeDate: '2027-01-08', owner: 'María Gómez', notes: 'Ajustando descuento por volumen.' }
];

function initInputModalityTracker() {
  const root = document.documentElement;
  root.setAttribute('data-input-mode', 'pointer');
  document.addEventListener('keydown', (e) => {
    const key = typeof e.key === 'string' ? e.key : '';
    if (key === 'Tab' || key.startsWith('Arrow') || key === 'Enter' || key === 'Escape' || ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'k')) {
      root.setAttribute('data-input-mode', 'keyboard');
    }
  }, true);
  document.addEventListener('pointerdown', () => {
    root.setAttribute('data-input-mode', 'pointer');
  }, true);
}

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function updateWithViewTransition(fn) {
  if (!document.startViewTransition) {
    fn();
    return;
  }
  document.startViewTransition(fn);
}

function initCatalogFiltering(searchInputEl) {
  const cards = Array.from(document.querySelectorAll('.lab-card[data-category]'));
  const banners = Array.from(document.querySelectorAll('.lab-section-banner[data-category]'));
  const counterEl = document.getElementById('catalogCounter');
  const emptyEl = document.getElementById('catalogEmptyState');
  const emptyQueryEl = document.getElementById('catalogEmptyQuery');
  const filterBtns = Array.from(document.querySelectorAll('[data-cat-filter]'));

  const cardEntries = cards.map((card) => ({
    card,
    cat: card.dataset.category,
    isSearchCard: card.id === 'obj-04',
    haystack: normalizeSearchText(
      `${card.dataset.num || ''} #${card.dataset.num || ''} ${card.dataset.category || ''} ${card.dataset.keywords || ''} ${card.textContent || ''}`
    )
  }));

  let activeCat = 'ALL';
  let activeQuery = '';

  const applyFilter = () => {
    const normQ = normalizeSearchText(activeQuery).trim();
    const tokens = normQ ? normQ.split(/\s+/).filter(Boolean) : [];
    let matchedCount = 0;
    const catVisible = new Map();

    cardEntries.forEach(({ card, cat, isSearchCard, haystack }) => {
      const matchCat = activeCat === 'ALL' || cat === activeCat;
      const matchQ = tokens.length === 0 || tokens.every((tok) => haystack.includes(tok));
      const isDirectMatch = matchCat && matchQ;
      const keepPinned = isSearchCard && (tokens.length > 0 || document.activeElement === searchInputEl) && (activeCat === 'ALL' || activeCat === 'A' || tokens.length > 0);
      const show = isDirectMatch || keepPinned;
      card.hidden = !show;
      if (!isDirectMatch && keepPinned) {
        card.setAttribute('data-search-pinned', 'true');
      } else {
        card.removeAttribute('data-search-pinned');
      }
      if (isDirectMatch) matchedCount += 1;
      if (show) catVisible.set(cat, (catVisible.get(cat) || 0) + 1);
    });

    banners.forEach((b) => {
      b.hidden = !catVisible.get(b.dataset.category);
    });

    const isEmpty = tokens.length > 0 && matchedCount === 0;
    if (emptyEl) emptyEl.hidden = !isEmpty;
    if (emptyQueryEl && isEmpty) emptyQueryEl.textContent = activeQuery.trim();

    if (counterEl) counterEl.textContent = `${matchedCount} de ${cards.length} objetos`;
    return matchedCount;
  };

  const ensureSearchVisible = () => {
    if (activeCat !== 'ALL' && activeCat !== 'A') {
      activeCat = 'ALL';
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.catFilter === 'ALL')));
      applyFilter();
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.catFilter;
      filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateWithViewTransition(applyFilter);
    });
  });

  return {
    filterByQuery(query) {
      activeQuery = query;
      return applyFilter();
    },
    ensureSearchVisible
  };
}

function initSnippetCopyButtons(toasts) {
  document.querySelectorAll('[data-copy-card]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.lab-card');
      const body = card?.querySelector('.lab-card__body');
      if (!body) return;
      try {
        await navigator.clipboard.writeText(body.innerHTML.trim());
        toasts.show(`Snippet #${card.dataset.num} copiado`, 'ok');
      } catch {
        toasts.show('No se pudo copiar automáticamente', 'warn');
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initInputModalityTracker();

  const toasts = new ToastManager(document.getElementById('toastViewport'));
  const notify = (msg, tone = 'info', opts) => toasts.show(msg, tone, opts);

  let swatchPicker = null;
  let bgManager = null;
  let sidebar = null;

  const studio = new ThemeStudio(document.getElementById('themeStudioPanel'), {
    onNotify: notify,
    onChange: (state) => {
      swatchPicker?.render();
      if (sidebar && typeof state.glassCards === 'boolean') {
        sidebar.setGlassMode(state.glassCards, true);
      }
      if (bgManager) {
        bgManager.applyConfig(state.background || 'none', state.bgConfig || null, true);
        bgManager.refreshThemeColors();
      }
    }
  });

  bgManager = new BackgroundManager({
    onNotify: notify,
    onChange: ({ background, bgConfig }) => studio.setBackgroundState({ background, bgConfig }, true)
  });
  bgManager.applyConfig(studio.state.background || 'none', studio.state.bgConfig || null, true);
  bgManager.refreshThemeColors();

  const topbarToggleBtn = document.getElementById('topbarToggleSidebarBtn');
  const selectCategory = (cat) => {
    const targetBtn = document.querySelector(`[data-cat-filter="${cat}"]`);
    if (targetBtn) targetBtn.click();
  };

  sidebar = new GlassSidebar(document.getElementById('sidebarStage'), {
    onNotify: notify,
    onNavigate: (name) => {
      const crumb = document.getElementById('topbarActiveModule');
      if (crumb) crumb.textContent = name;
    },
    onFilterCategory: (cat) => selectCategory(cat),
    onGlassChange: (enabled) => studio.setGlassCards(enabled, true),
    onAction: (action) => {
      if (action === 'studio') {
        const panel = document.getElementById('themeStudioPanel');
        const collapse = document.getElementById('themeStudioCollapse');
        const toggle = document.getElementById('studioToggleBtn');
        if (collapse && collapse.getAttribute('data-collapsed') === 'true' && toggle) {
          toggle.click();
        }
        panel?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'backgrounds') {
        bgManager.expandPanel();
        document.getElementById('backgroundStudioPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'export') {
        studio.openExportModal();
      } else if (action === 'spatial-demo') {
        window.location.href = './spatial-dashboard.html';
      } else if (action === 'flutter-mobile') {
        window.location.href = './mobile-preview.html';
      }
    },
    onToggle: (isExpanded) => {
      if (topbarToggleBtn) {
        topbarToggleBtn.textContent = isExpanded ? 'Contraer menú' : 'Expandir menú';
        topbarToggleBtn.setAttribute('aria-expanded', String(isExpanded));
      }
    }
  });
  sidebar.setGlassMode(Boolean(studio.state.glassCards), true);

  topbarToggleBtn?.addEventListener('click', () => sidebar.toggle());

  const globalSearchInput = document.getElementById('globalSearchInput');
  const catalogFilter = initCatalogFiltering(globalSearchInput);
  initSnippetCopyButtons(toasts);

  new LateValidationInput(document.getElementById('obj-01'));
  new MaskedCurrencyInput(document.getElementById('obj-02-currency'));
  new MaskedPhoneInput(document.getElementById('obj-02-phone'));
  new CredentialInput(document.getElementById('obj-03'), { onNotify: notify });

  const globalSearch = new GlobalShortcutSearch(globalSearchInput, {
    onSearch: catalogFilter.filterByQuery,
    onBeforeFocus: catalogFilter.ensureSearchVisible,
    statusEl: document.getElementById('globalSearchStatus')
  });

  document.getElementById('topbarSearchTriggerBtn')?.addEventListener('click', () => globalSearch.focusSearch());
  document.getElementById('catalogClearSearchBtn')?.addEventListener('click', () => globalSearch.clear({ focus: true }));

  const stepper = new Stepper(document.getElementById('obj-05-stepper'), { min: 0, max: 20, step: 1, value: 2 });
  document.querySelectorAll('[data-stepper-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextStep = Number(btn.dataset.stepperStep);
      stepper.setStep(nextStep);
      document.querySelectorAll('[data-stepper-step]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    });
  });

  new RangeSlider(document.getElementById('obj-06-single'), {
    min: 0, max: 100, step: 1, values: [68], format: (v) => `${v}%`
  });
  new RangeSlider(document.getElementById('obj-06-double'), {
    min: 5000, max: 85000, step: 1000, values: [18000, 56000],
    format: (v) => `$${(v / 1000).toFixed(0)}k`
  });

  new AutoGrowTextarea(
    document.getElementById('obj-07-textarea'),
    document.getElementById('obj-07-counter'),
    240
  );

  document.querySelectorAll('#obj-08 .crm-switch').forEach((sw) => new SwitchToggle(sw));
  new TriStateCheckbox(document.getElementById('obj-09'));
  new RadioPills(document.getElementById('obj-10-pills'));
  new SegmentedControl(document.getElementById('obj-10-seg'), {
    onChange: (val) => notify(`Vista seleccionada: ${val}`, 'info')
  });
  new ClassicRadioGroup(document.getElementById('obj-11-radio'));
  new MultiFilterPills(document.getElementById('obj-12'));
  new DynamicChips(document.getElementById('obj-13'), {
    initial: [
      { label: 'Enterprise', color: '#2563EB' },
      { label: 'Q4 Renewal', color: '#0D9488' },
      { label: 'Riesgo Churn', color: '#D97706' },
      { label: 'VIP', color: '#7C3AED' }
    ]
  });

  new DropdownSelect(document.getElementById('obj-14-select'), {
    options: [
      { value: 'prospecto', label: 'Prospecto', color: '#94A3B8' },
      { value: 'calificado', label: 'Calificado', color: '#2563EB' },
      { value: 'propuesta', label: 'Propuesta enviada', color: '#7C3AED' },
      { value: 'negociacion', label: 'Negociación', color: '#D97706' },
      { value: 'ganado', label: 'Cerrado Ganado', color: '#0D9488' }
    ],
    value: 'negociacion'
  });

  new Listbox(document.getElementById('obj-15-multi'), {
    multi: true,
    groups: [
      {
        label: 'Ejecutivos Norte',
        items: [
          { value: 'rv', label: 'Ronal Vargas', selected: true },
          { value: 'er', label: 'Elena Rivas', selected: false },
          { value: 'cm', label: 'Carlos Mena', selected: true }
        ]
      },
      {
        label: 'Ejecutivos Sur',
        items: [
          { value: 'ab', label: 'Ana Beltrán', selected: false },
          { value: 'lp', label: 'Luis Pardo', selected: false }
        ]
      }
    ]
  });

  new Combobox(document.getElementById('obj-16-single'), {
    items: ['Grupo Andino', 'Solaris Tech', 'Banco Meridiano', 'Norte Logística', 'Clínica Aurora', 'Vega Retail'],
    multi: false,
    idPrefix: 'cb-single',
    onCreate: (val) => notify(`Registro creado: ${val}`, 'ok')
  });

  new Combobox(document.getElementById('obj-16-multi'), {
    items: ['SaaS', 'Fintech', 'Salud', 'Logística', 'Retail', 'Energía'],
    multi: true,
    initialSelected: ['SaaS', 'Fintech'],
    idPrefix: 'cb-multi'
  });

  new DateTimePicker(document.getElementById('obj-17-dp'));

  swatchPicker = new ColorSwatchPicker(document.getElementById('obj-18'), {
    getSurfaceColor: () => studio.getSurfaceColor()
  });

  new FileDropZone(document.getElementById('obj-19'), { onNotify: notify });

  new SmartTooltipGroup(document.getElementById('obj-20-toolbar'));
  new SplitButton(document.getElementById('obj-20-split'), {
    onAction: (action) => notify(`Acción ejecutada: ${action}`, 'info')
  });

  new AsyncButton(
    document.getElementById('obj-21-async'),
    document.getElementById('obj-21-status'),
    { onDone: () => notify('Sincronización completada', 'ok') }
  );

  new ProgressShowcase(document.getElementById('obj-22'));
  new QuotaMeter(document.getElementById('obj-23-meter'));
  new SkeletonToggle(document.getElementById('obj-23-skel'));

  new Sparkline(document.getElementById('obj-24-spark'));
  new MicroBarChart(document.getElementById('obj-25-bars'));
  new BulletComplianceCard(document.getElementById('obj-26-bullet'));

  const messageModal = new MessageModal(document.getElementById('messageModal'), {
    onNotify: notify,
    onSend: ({ recipients, channel, subject }) => {
      sidebar.addMessage(`${recipients[0]} (${channel})`, subject);
      notify(`Mensaje enviado por ${channel} a ${recipients.join(', ')}`, 'ok');
    }
  });

  let table = null;
  const drawer = new SlideOverDrawer(document.getElementById('contactDrawer'), {
    onNotify: notify,
    onSave: (id, patch) => {
      const prev = table?.updateRow(id, patch);
      if (id === 'd1') syncKanbanCard(patch);
      notify(`Ficha actualizada: ${patch.account}`, 'ok', prev ? {
        undoLabel: 'Deshacer',
        onUndo: () => {
          table?.updateRow(id, prev);
          if (id === 'd1') syncKanbanCard(prev);
        }
      } : undefined);
    }
  });

  const openDealDrawer = (dealId) => {
    const deal = table?.getRow(dealId) || INITIAL_DEALS[0];
    drawer.open(deal);
  };

  const contextMenu = new ContextMenu(document.getElementById('rowContextMenu'), {
    onSelect: (action, id) => {
      const deal = table?.getRow(id) || INITIAL_DEALS[0];
      if (action === 'inspect') openDealDrawer(deal.id);
      else if (action === 'message') messageModal.open([deal.account]);
      else if (action === 'won') {
        const prev = table?.updateRow(deal.id, { stage: 'Ganado' });
        notify(`${deal.account} marcado como Ganado`, 'ok', prev ? {
          undoLabel: 'Deshacer',
          onUndo: () => table?.updateRow(deal.id, prev)
        } : undefined);
      } else if (action === 'archive') {
        notify(`Trato archivado: ${deal.account}`, 'warn', {
          undoLabel: 'Deshacer',
          onUndo: () => notify(`Restaurado: ${deal.account}`, 'info')
        });
      }
    }
  });

  table = new InlineDataTable(document.getElementById('obj-28-table'), {
    rows: INITIAL_DEALS,
    onOpenDrawer: openDealDrawer,
    onOpenMenu: (anchor, id) => contextMenu.open(anchor, id),
    onBulkMessage: (names) => messageModal.open(names),
    onNotify: notify
  });

  new KanbanDealCard(document.getElementById('obj-27-card'), {
    onOpenDrawer: openDealDrawer,
    onOpenMenu: (anchor, id) => contextMenu.open(anchor, id)
  });

  new Accordion(document.getElementById('obj-29-acc'));
  new SlidingTabs(document.getElementById('obj-30-tabs'));

  document.getElementById('launchMessageModalBtn')?.addEventListener('click', () => messageModal.open());
  document.getElementById('launchDrawerBtn')?.addEventListener('click', () => openDealDrawer('d1'));
  document.getElementById('launchContextMenuBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    contextMenu.open(e.currentTarget, 'd1');
  });

  document.querySelectorAll('[data-fire-toast]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tone = btn.dataset.fireToast;
      const msgs = {
        ok: ['Trato sincronizado con el ERP', { undoLabel: 'Deshacer', onUndo: () => notify('Cambio revertido', 'info') }],
        warn: ['Límite de cuota al 84%', {}],
        err: ['Error de validación en factura #408', {}],
        info: ['3 notas nuevas registradas hoy', {}]
      };
      const [text, opts] = msgs[tone] || msgs.info;
      notify(text, tone, opts);
    });
  });

  // === Sección G · Controles Espaciales y Cristal (#34–#39) ===
  new AiCommandOrbBar(document.getElementById('obj-34-orb'), {
    onApplyProfile: (id) => studio.applyProfile(id),
    onToggleGlass: (enabled) => {
      studio.setGlassCards(enabled, false);
      sidebar.setGlassMode(enabled, true);
    },
    onExportCss: () => studio.openExportModal(),
    onOpenMessages: () => messageModal.open(),
    onNotify: notify
  });
  new RadialSpotlightKpis(document.getElementById('obj-35-spot'));
  new HatchedCashFlowChart(document.getElementById('obj-36-cf'));
  new SplitQuotaMeter(document.getElementById('obj-37-split'));
  new CorporateCard3D(document.getElementById('obj-38-card'), { onNotify: notify });
  new SpatialFloatingDock(document.getElementById('obj-39-dock'), {
    onAction: (action) => {
      if (action === 'demo') window.location.href = './spatial-dashboard.html';
      else if (action === 'message') messageModal.open();
      else if (action === 'glass') sidebar.toggleNightMode();
      else if (action === 'export') studio.openExportModal();
    },
    onNotify: notify
  });

  // === Sección H · Tarjetas Post-it Aisladas y Schedule (#40–#43) ===
  new TapedStickyNotesBoard(document.getElementById('obj-40-postits'), { onNotify: notify });
  new PinnedCorkIndexCards(document.getElementById('obj-41-cork'), { onNotify: notify });
  new LegalPadTaskSheet(document.getElementById('obj-42-pad'), { onNotify: notify });
  new CrmSchedulePlanner(document.getElementById('obj-43-schedule'), { onNotify: notify });

  function syncKanbanCard(deal) {
    const amt = document.getElementById('kanbanDealAmount');
    const title = document.getElementById('kanbanDealTitle');
    if (amt) amt.textContent = `$${Number(deal.amount).toLocaleString('en-US')}`;
    if (title) title.textContent = `Migración Cloud — ${deal.account}`;
  }
});
