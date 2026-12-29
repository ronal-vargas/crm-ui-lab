import 'package:flutter/widgets.dart';
import '../controls/action_controls.dart';
import '../controls/data_controls.dart';
import '../controls/inputs_controls.dart';
import '../controls/overlay_controls.dart';
import '../controls/picker_controls.dart';
import '../controls/selection_controls.dart';
import '../controls/spatial_controls.dart';
import '../controls/tactile_schedule_controls.dart';

/// Definición de un objeto reutilizable del catálogo CRM UI Lab (`#01`–`#43`).
class CrmCatalogEntry {
  const CrmCatalogEntry({
    required this.number,
    required this.category,
    required this.title,
    required this.subtitle,
    required this.keywords,
    required this.codeSnippet,
    required this.builder,
  });

  final String number;
  final String category;
  final String title;
  final String subtitle;
  final String keywords;
  final String codeSnippet;
  final Widget Function(BuildContext context, ValueChanged<String> onNotify) builder;
}

/// Categorías oficiales del laboratorio (A–H).
const Map<String, String> kCrmCategories = {
  'ALL': 'Todos (43)',
  'A': 'A · Inputs',
  'B': 'B · Selección',
  'C': 'C · Pickers',
  'D': 'D · Acciones',
  'E': 'E · Datos',
  'F': 'F · Overlays',
  'G': 'G · Espacial',
  'H': 'H · Post-its & Agenda',
};

/// Registro completo de los 43 controles interactivos con código Dart listo para copiar.
class CrmCatalogRegistry {
  const CrmCatalogRegistry._();

  static final List<CrmCatalogEntry> items = [
    // Grupo A · Inputs
    CrmCatalogEntry(
      number: '01',
      category: 'A',
      title: 'Validación tardía (Email)',
      subtitle: 'Solo valida al perder foco y se recupera al instante.',
      keywords: 'email correo validacion input blur',
      codeSnippet: 'const CrmLateValidationField()',
      builder: (_, __) => const CrmLateValidationField(),
    ),
    CrmCatalogEntry(
      number: '02',
      category: 'A',
      title: 'Moneda y teléfono enmascarados',
      subtitle: 'Formatters USD y +1 con cifras tabulares.',
      keywords: 'moneda usd telefono mask tabular',
      codeSnippet: 'const CrmMaskedCurrencyPhoneField()',
      builder: (_, __) => const CrmMaskedCurrencyPhoneField(),
    ),
    CrmCatalogEntry(
      number: '03',
      category: 'A',
      title: 'Token API + entropía',
      subtitle: 'Medidor de 4 barras, ver/ocultar, rotar y copiar.',
      keywords: 'api token password secreto entropia',
      codeSnippet: 'CrmCredentialTokenField(onNotify: showToast)',
      builder: (_, notify) => CrmCredentialTokenField(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '04',
      category: 'A',
      title: 'Buscador global con atajo',
      subtitle: 'Insignia Ctrl K y limpieza instantánea.',
      keywords: 'buscar search shortcut filtro',
      codeSnippet: 'const CrmGlobalSearchField()',
      builder: (_, __) => const CrmGlobalSearchField(),
    ),
    CrmCatalogEntry(
      number: '05',
      category: 'A',
      title: 'Stepper numérico',
      subtitle: 'Auto-repetición al mantener presionado + ×1/×5/×10.',
      keywords: 'stepper numero cantidad contador',
      codeSnippet: 'const CrmNumericStepper(initialValue: 12)',
      builder: (_, __) => const CrmNumericStepper(),
    ),
    CrmCatalogEntry(
      number: '06',
      category: 'A',
      title: 'Sliders simple y rango USD',
      subtitle: 'Probabilidad de cierre y rango presupuestario.',
      keywords: 'slider range rango porcentaje',
      codeSnippet: 'const CrmDualSliders()',
      builder: (_, __) => const CrmDualSliders(),
    ),
    CrmCatalogEntry(
      number: '07',
      category: 'A',
      title: 'Textarea auto-expansible',
      subtitle: 'Crece con las líneas e indica el límite.',
      keywords: 'textarea notas contador limite',
      codeSnippet: 'const CrmAutoGrowTextarea(maxLength: 240)',
      builder: (_, __) => const CrmAutoGrowTextarea(),
    ),

    // Grupo B · Selección
    CrmCatalogEntry(
      number: '08',
      category: 'B',
      title: 'Switch CRM personalizado',
      subtitle: 'Interruptor suave sincronizado al skin activo.',
      keywords: 'switch toggle interruptor sla',
      codeSnippet: 'const CrmSwitchTile()',
      builder: (_, __) => const CrmSwitchTile(),
    ),
    CrmCatalogEntry(
      number: '09',
      category: 'B',
      title: 'Checkbox tri-estado',
      subtitle: 'Control padre indeterminado para permisos.',
      keywords: 'checkbox triestado permisos lote',
      codeSnippet: 'const CrmTriStateCheckboxGroup()',
      builder: (_, __) => const CrmTriStateCheckboxGroup(),
    ),
    CrmCatalogEntry(
      number: '10',
      category: 'B',
      title: 'Segmentado deslizante + Pills',
      subtitle: 'Selector animado de periodo y canal.',
      keywords: 'segmented pills periodo canal',
      codeSnippet: 'const CrmPillsAndSegmented()',
      builder: (_, __) => const CrmPillsAndSegmented(),
    ),
    CrmCatalogEntry(
      number: '11',
      category: 'B',
      title: 'Radio clásico en tarjetas SLA',
      subtitle: 'Opciones con borde de acento y descripción.',
      keywords: 'radio sla plan tarjeta',
      codeSnippet: 'const CrmClassicRadioCards()',
      builder: (_, __) => const CrmClassicRadioCards(),
    ),
    CrmCatalogEntry(
      number: '12',
      category: 'B',
      title: 'Filter pills multi-selección',
      subtitle: 'Filtra múltiples etapas del pipeline.',
      keywords: 'filter pills etapas multiple',
      codeSnippet: 'const CrmMultiFilterPills()',
      builder: (_, __) => const CrmMultiFilterPills(),
    ),
    CrmCatalogEntry(
      number: '13',
      category: 'B',
      title: 'Chips dinámicos removibles',
      subtitle: 'Añade y elimina etiquetas en línea.',
      keywords: 'chips etiquetas tags dinamico',
      codeSnippet: 'const CrmDynamicChipsInput()',
      builder: (_, __) => const CrmDynamicChipsInput(),
    ),

    // Grupo C · Pickers
    CrmCatalogEntry(
      number: '14',
      category: 'C',
      title: 'Dropdown select CRM',
      subtitle: 'Selector de ejecutivo responsable.',
      keywords: 'dropdown select responsable',
      codeSnippet: 'const CrmDropdownSelect()',
      builder: (_, __) => const CrmDropdownSelect(),
    ),
    CrmCatalogEntry(
      number: '15',
      category: 'C',
      title: 'Listbox agrupado',
      subtitle: 'Multi-selección por área Ventas/Operaciones.',
      keywords: 'listbox grupos cuentas multi',
      codeSnippet: 'const CrmGroupedListbox()',
      builder: (_, __) => const CrmGroupedListbox(),
    ),
    CrmCatalogEntry(
      number: '16',
      category: 'C',
      title: 'Combobox creable',
      subtitle: 'Busca cuentas o crea nuevas al escribir.',
      keywords: 'combobox autocomplete crear',
      codeSnippet: 'const CrmCreatableCombobox()',
      builder: (_, __) => const CrmCreatableCombobox(),
    ),
    CrmCatalogEntry(
      number: '17',
      category: 'C',
      title: 'Date & Time Picker rápido',
      subtitle: 'Atajos Hoy/Mañana/+7d y calendario nativo.',
      keywords: 'fecha hora date time calendario',
      codeSnippet: 'const CrmQuickDateTimePicker()',
      builder: (_, __) => const CrmQuickDateTimePicker(),
    ),
    CrmCatalogEntry(
      number: '18',
      category: 'C',
      title: 'Selector Okabe-Ito + WCAG',
      subtitle: 'Paleta accesible con ratio en vivo.',
      keywords: 'color okabe ito wcag contraste',
      codeSnippet: 'const CrmOkabeItoColorPicker()',
      builder: (_, __) => const CrmOkabeItoColorPicker(),
    ),
    CrmCatalogEntry(
      number: '19',
      category: 'C',
      title: 'Adjuntos con progreso',
      subtitle: 'Adjunta documentos con barra animada.',
      keywords: 'archivo upload dropzone pdf',
      codeSnippet: 'const CrmAttachmentDropCard()',
      builder: (_, __) => const CrmAttachmentDropCard(),
    ),

    // Grupo D · Acciones
    CrmCatalogEntry(
      number: '20',
      category: 'D',
      title: 'Jerarquía de botones + Split',
      subtitle: 'Primario, outline, ghost, tooltip y split menu.',
      keywords: 'botones split tooltip accion',
      codeSnippet: 'CrmButtonHierarchyShowcase(onNotify: showToast)',
      builder: (_, notify) => CrmButtonHierarchyShowcase(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '21',
      category: 'D',
      title: 'Botón asíncrono ancho fijo',
      subtitle: 'Idle -> Loading -> OK sin saltos de layout.',
      keywords: 'async boton spinner loading',
      codeSnippet: 'CrmAsyncActionButton(onDone: () {})',
      builder: (_, notify) => CrmAsyncActionButton(onDone: () => notify('Sincronización ERP completada')),
    ),
    CrmCatalogEntry(
      number: '22',
      category: 'D',
      title: 'Progreso de pipeline (5 etapas)',
      subtitle: 'Toca cualquier etapa para avanzar el trato.',
      keywords: 'progreso pipeline etapas',
      codeSnippet: 'const CrmPipelineProgressCard()',
      builder: (_, __) => const CrmPipelineProgressCard(),
    ),
    CrmCatalogEntry(
      number: '23',
      category: 'D',
      title: 'Cuota por umbrales + Skeleton',
      subtitle: 'Colorea al 70%/90% y alterna modo skeleton.',
      keywords: 'cuota meter skeleton shimmer',
      codeSnippet: 'const CrmQuotaAndSkeletonCard()',
      builder: (_, __) => const CrmQuotaAndSkeletonCard(),
    ),

    // Grupo E · Datos
    CrmCatalogEntry(
      number: '24',
      category: 'E',
      title: 'Sparkline interactivo 30d',
      subtitle: 'Desliza el dedo sobre la curva para inspeccionar.',
      keywords: 'sparkline grafico ingresos 30d',
      codeSnippet: 'const CrmInteractiveSparkline()',
      builder: (_, __) => const CrmInteractiveSparkline(),
    ),
    CrmCatalogEntry(
      number: '25',
      category: 'E',
      title: 'Micro-barras 12 meses',
      subtitle: 'Toca un mes para leer el monto exacto.',
      keywords: 'barras grafico meses',
      codeSnippet: 'const CrmMonthlyMicroBars()',
      builder: (_, __) => const CrmMonthlyMicroBars(),
    ),
    CrmCatalogEntry(
      number: '26',
      category: 'E',
      title: 'Bullet chart + Anillo',
      subtitle: 'Comparativo de cumplimiento contra meta Q4.',
      keywords: 'bullet ring anillo cumplimiento',
      codeSnippet: 'const CrmBulletComplianceCard(value: 0.84, target: 0.9)',
      builder: (_, __) => const CrmBulletComplianceCard(),
    ),
    CrmCatalogEntry(
      number: '27',
      category: 'E',
      title: 'Tarjeta Kanban CRM',
      subtitle: 'Avanza de etapa y refleja acento Volt/skin.',
      keywords: 'kanban tarjeta trato crm',
      codeSnippet: 'CrmKanbanDealCard(onNotify: showToast)',
      builder: (_, notify) => CrmKanbanDealCard(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '28',
      category: 'E',
      title: 'Tabla CRM con acciones masivas',
      subtitle: 'Ordena por monto y marca múltiples ganados.',
      keywords: 'tabla data grid deals lote',
      codeSnippet: 'CrmInlineDataTable(onNotify: showToast)',
      builder: (_, notify) => CrmInlineDataTable(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '29',
      category: 'E',
      title: 'Acordeón de propiedades',
      subtitle: 'Transición AnimatedSize para metadatos.',
      keywords: 'acordeon collapse propiedades',
      codeSnippet: 'const CrmPropertyAccordion()',
      builder: (_, __) => const CrmPropertyAccordion(),
    ),
    CrmCatalogEntry(
      number: '30',
      category: 'E',
      title: 'Tabs deslizantes',
      subtitle: 'Cambia entre Actividad, Notas y Archivos.',
      keywords: 'tabs pestanas actividad notas',
      codeSnippet: 'const CrmSlidingTabs()',
      builder: (_, __) => const CrmSlidingTabs(),
    ),

    // Grupo F · Overlays
    CrmCatalogEntry(
      number: '31',
      category: 'F',
      title: 'Modal con borrador seguro',
      subtitle: 'Conserva el texto si cierras antes de enviar.',
      keywords: 'modal borrador mensaje sheet',
      codeSnippet: 'CrmDraftSafeMessageModal(onNotify: showToast)',
      builder: (_, notify) => CrmDraftSafeMessageModal(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '32',
      category: 'F',
      title: 'Inspector de trato (Sheet)',
      subtitle: 'Edita etapa y monto en hoja adaptable.',
      keywords: 'drawer inspector hoja editar',
      codeSnippet: 'CrmDealInspectorSheet(onNotify: showToast)',
      builder: (_, notify) => CrmDealInspectorSheet(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '33',
      category: 'F',
      title: 'Toasts undo + Menú contextual',
      subtitle: 'Notificaciones semánticas con Deshacer.',
      keywords: 'toast snackbar menu contextual undo',
      codeSnippet: 'CrmToastAndContextMenuCard(onNotify: showToast)',
      builder: (_, notify) => CrmToastAndContextMenuCard(onNotify: notify),
    ),

    // Grupo G · Espacial & Glass
    CrmCatalogEntry(
      number: '34',
      category: 'G',
      title: 'Barra de comandos IA + Orbe',
      subtitle: 'Orbe animado de 3 lóbulos y órdenes en texto.',
      keywords: 'ia orb comando espacial',
      codeSnippet: 'CrmAiCommandOrbBar(onCommand: handleCmd)',
      builder: (_, notify) => CrmAiCommandOrbBar(onCommand: (cmd) => notify('IA: $cmd')),
    ),
    CrmCatalogEntry(
      number: '35',
      category: 'G',
      title: 'KPIs con foco radial 2×2',
      subtitle: 'Toca un KPI para destacar con el color de acento.',
      keywords: 'kpi spotlight radial grid',
      codeSnippet: 'const CrmRadialSpotlightKpis()',
      builder: (_, __) => const CrmRadialSpotlightKpis(),
    ),
    CrmCatalogEntry(
      number: '36',
      category: 'G',
      title: 'Flujo de caja rayado 12m',
      subtitle: 'Ingresos sólidos vs gastos rayados a 45°.',
      keywords: 'cashflow rayado hatched grafico',
      codeSnippet: 'const CrmHatchedCashFlowChart()',
      builder: (_, __) => const CrmHatchedCashFlowChart(),
    ),
    CrmCatalogEntry(
      number: '37',
      category: 'G',
      title: 'Medidor de cuota dividido',
      subtitle: 'Cobrado sólido + pendiente rayado diagonal.',
      keywords: 'cuota split rayado cobranza',
      codeSnippet: 'const CrmSplitQuotaMeter()',
      builder: (_, __) => const CrmSplitQuotaMeter(),
    ),
    CrmCatalogEntry(
      number: '38',
      category: 'G',
      title: 'Tarjeta corporativa 3D',
      subtitle: 'Giro 180°, 5 acabados, congelar y límite.',
      keywords: 'tarjeta 3d flip cvv congelar',
      codeSnippet: 'CrmCorporateCard3D(onNotify: showToast)',
      builder: (_, notify) => CrmCorporateCard3D(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '39',
      category: 'G',
      title: 'Dock flotante espacial',
      subtitle: 'Pill activo deslizante y botón + rotatorio.',
      keywords: 'dock flotante navegacion espacial',
      codeSnippet: 'CrmSpatialFloatingDock(onNotify: showToast)',
      builder: (_, notify) => CrmSpatialFloatingDock(onNotify: notify),
    ),

    // Grupo H · Post-its aislados & Schedule
    CrmCatalogEntry(
      number: '40',
      category: 'H',
      title: 'Notas Post-it pastel aisladas',
      subtitle: 'Cinta translúcida, tinta oscura local y crear notas.',
      keywords: 'postit nota pastel cinta aislado',
      codeSnippet: 'CrmTapedStickyNotesBoard(onNotify: showToast)',
      builder: (_, notify) => CrmTapedStickyNotesBoard(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '41',
      category: 'H',
      title: 'Tablero de corcho + Chinchetas 3D',
      subtitle: 'Fichas rayadas que saltan entre Lead y Qualified.',
      keywords: 'corcho chincheta pin ficha aislado',
      codeSnippet: 'CrmPinnedCorkIndexCards(onNotify: showToast)',
      builder: (_, notify) => CrmPinnedCorkIndexCards(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '42',
      category: 'H',
      title: 'Block legal amarillo',
      subtitle: 'Encabezado cuero, doble margen rojo y tachado.',
      keywords: 'legal pad block amarillo tareas',
      codeSnippet: 'CrmLegalPadTaskSheet(onNotify: showToast)',
      builder: (_, notify) => CrmLegalPadTaskSheet(onNotify: notify),
    ),
    CrmCatalogEntry(
      number: '43',
      category: 'H',
      title: 'CRM Schedule (Meses · Días · Horas)',
      subtitle: '12 meses, calendario 7×6, horas 08:00–20:00 y citas.',
      keywords: 'schedule agenda calendario citas recordatorios horas',
      codeSnippet: 'CrmSchedulePlanner(onNotify: showToast)',
      builder: (_, notify) => CrmSchedulePlanner(onNotify: notify),
    ),
  ];
}
