import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/widgets.dart';
import '../../data/repositories/lab_repository.dart';
import '../../domain/models/lab_models.dart';

/// ViewModel central MVVM que controla el skin, fondo, navegación, filtros
/// y sincronización en vivo vía query/fragment URL (sin usar `dart:html`).
class LabViewModel extends ChangeNotifier {
  LabViewModel({required LabRepository repository}) {
    _ledger = repository.loadLedger();
    _invoices = repository.loadInvoices();
    _applyUri(Uri.base, notify: false);
    final defaultRoute = WidgetsBinding.instance.platformDispatcher.defaultRouteName;
    if (defaultRoute.isNotEmpty) {
      final parsed = Uri.tryParse(defaultRoute);
      if (parsed != null) _applyUri(parsed, notify: false);
    }
  }

  late final List<LedgerEntry> _ledger;
  late final List<InvoiceItem> _invoices;

  CrmTokens _tokens = CrmPresets.vertixGlass;
  LabTab _activeTab = LabTab.catalog;
  DashboardSection _dashboardSection = DashboardSection.overview;
  String _selectedCategory = 'ALL';
  String _searchQuery = '';
  double _usdAmount = 1250;
  String _targetCurrency = 'EUR';

  CrmTokens get tokens => _tokens;
  LabTab get activeTab => _activeTab;
  DashboardSection get dashboardSection => _dashboardSection;
  String get selectedCategory => _selectedCategory;
  String get searchQuery => _searchQuery;
  double get usdAmount => _usdAmount;
  String get targetCurrency => _targetCurrency;
  List<LedgerEntry> get ledger => List.unmodifiable(_ledger);
  List<InvoiceItem> get invoices => List.unmodifiable(_invoices);

  double get convertedAmount {
    final rate = switch (_targetCurrency) {
      'EUR' => 0.92,
      'COP' => 4180.0,
      'MXN' => 20.1,
      _ => 1.0,
    };
    return _usdAmount * rate;
  }

  List<CrmCatalogEntry> get filteredCatalog {
    final q = _searchQuery.trim().toLowerCase();
    return CrmCatalogRegistry.items.where((entry) {
      final matchCat = _selectedCategory == 'ALL' || entry.category == _selectedCategory;
      if (!matchCat) return false;
      if (q.isEmpty) return true;
      return entry.number.contains(q) ||
          entry.title.toLowerCase().contains(q) ||
          entry.subtitle.toLowerCase().contains(q) ||
          entry.keywords.toLowerCase().contains(q);
    }).toList();
  }

  /// Sincroniza parámetros desde `Uri.base` o desde cambios de hash del iframe simulador.
  void applyRouteUri(Uri uri) => _applyUri(uri, notify: true);

  /// Sincroniza parámetros desde una cadena de ruta inicial o generada por Navigator.
  void applyRouteString(String routeName) {
    final parsed = Uri.tryParse(routeName);
    if (parsed != null) _applyUri(parsed, notify: true);
  }

  void _applyUri(Uri uri, {required bool notify}) {
    final params = <String, String>{...uri.queryParameters};
    if (uri.fragment.contains('?')) {
      final queryPart = uri.fragment.split('?').last;
      params.addAll(Uri.splitQueryString(queryPart));
    }

    var changed = false;
    final skinSlug = params['skin'];
    if (skinSlug != null && skinSlug.isNotEmpty) {
      final preset = CrmPresets.bySlug(skinSlug);
      if (preset.slug != _tokens.slug) {
        _tokens = preset;
        changed = true;
      }
    }

    final tab = params['tab']?.toLowerCase();
    if (tab != null) {
      final nextTab = switch (tab) {
        'dashboard' => LabTab.dashboard,
        'studio' => LabTab.studio,
        _ => LabTab.catalog,
      };
      if (nextTab != _activeTab) {
        _activeTab = nextTab;
        changed = true;
      }
    }

    final section = params['section']?.toLowerCase();
    if (section != null) {
      final nextSec = switch (section) {
        'activity' => DashboardSection.activity,
        'cards' => DashboardSection.cards,
        'invoices' => DashboardSection.invoices,
        'schedule' => DashboardSection.schedule,
        'reports' => DashboardSection.reports,
        'skins' => DashboardSection.skins,
        _ => DashboardSection.overview,
      };
      if (nextSec != _dashboardSection) {
        _dashboardSection = nextSec;
        changed = true;
      }
    }

    final cat = params['cat']?.toUpperCase();
    if (cat != null && kCrmCategories.containsKey(cat) && cat != _selectedCategory) {
      _selectedCategory = cat;
      changed = true;
    }

    if (notify && changed) notifyListeners();
  }

  void setTab(LabTab tab) {
    if (_activeTab == tab) return;
    _activeTab = tab;
    notifyListeners();
  }

  void setDashboardSection(DashboardSection section) {
    if (_dashboardSection == section) return;
    _dashboardSection = section;
    notifyListeners();
  }

  void setCategory(String category) {
    if (_selectedCategory == category) return;
    _selectedCategory = category;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    if (_searchQuery == query) return;
    _searchQuery = query;
    notifyListeners();
  }

  void applySkin(CrmTokens preset) {
    _tokens = preset;
    notifyListeners();
  }

  void setGlassCards(bool enabled) {
    _tokens = _tokens.copyWith(glassCards: enabled);
    notifyListeners();
  }

  void setBackground(CrmBackgroundKind bg) {
    _tokens = _tokens.copyWith(background: bg);
    notifyListeners();
  }

  void setSpatialScene(CrmSpatialScene scene) {
    _tokens = _tokens.copyWith(spatialScene: scene, background: CrmBackgroundKind.spatial);
    notifyListeners();
  }

  void setDensityScale(double scale) {
    _tokens = _tokens.copyWith(densityScale: scale);
    notifyListeners();
  }

  void setRadiusBase(double radius) {
    _tokens = _tokens.copyWith(radiusBase: radius);
    notifyListeners();
  }

  void setUsdAmount(double amount) {
    _usdAmount = amount;
    notifyListeners();
  }

  void setTargetCurrency(String code) {
    _targetCurrency = code;
    notifyListeners();
  }

  void toggleInvoicePaid(String number) {
    final idx = _invoices.indexWhere((i) => i.number == number);
    if (idx == -1) return;
    _invoices[idx].paid = !_invoices[idx].paid;
    notifyListeners();
  }

  String handleAiCommand(String raw) {
    final cmd = raw.toLowerCase();
    if (cmd.contains('volt') || cmd.contains('lumen') || cmd.contains('v2')) {
      applySkin(CrmPresets.crmV2Volt);
      return 'Skin aplicado: CRM v2 · Lumen Volt';
    }
    if (cmd.contains('refract') || cmd.contains('oscuro')) {
      applySkin(CrmPresets.refractDark);
      return 'Skin aplicado: Refract Liquid Dark';
    }
    if (cmd.contains('vertix')) {
      applySkin(CrmPresets.vertixGlass);
      return 'Skin aplicado: Vertix Spatial Glass';
    }
    if (cmd.contains('folio') || cmd.contains('papel')) {
      applySkin(CrmPresets.folioPaper);
      return 'Skin aplicado: Folio Warm Paper';
    }
    if (cmd.contains('lime') || cmd.contains('graphite')) {
      applySkin(CrmPresets.graphiteLime);
      return 'Skin aplicado: Graphite & Electric Lime';
    }
    if (cmd.contains('cristal') || cmd.contains('glass')) {
      setGlassCards(!_tokens.glassCards);
      return 'Modo cristal: ${_tokens.glassCards ? 'ON' : 'OFF'}';
    }
    if (cmd.contains('agenda') || cmd.contains('schedule')) {
      setTab(LabTab.dashboard);
      setDashboardSection(DashboardSection.schedule);
      return 'Abriendo Agenda CRM';
    }
    return 'Comando recibido: "$raw"';
  }
}
