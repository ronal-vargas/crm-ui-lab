import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import '../../domain/models/lab_models.dart';
import '../view_models/lab_view_model.dart';
import 'catalog_view.dart';
import 'spatial_dashboard_view.dart';
import 'theme_studio_view.dart';

class LabShellScreen extends StatelessWidget {
  const LabShellScreen({super.key, required this.viewModel});

  final LabViewModel viewModel;

  void _notify(BuildContext context, String msg) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(msg), duration: const Duration(milliseconds: 1900)));
  }

  void _openQuickSkinPicker(BuildContext context) {
    final tokens = CrmTokens.of(context);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: tokens.bgSurface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(tokens.radiusBase + 8))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Cambiar skin (9 oficiales)', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: tokens.textPrimary)),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: CrmPresets.all.map((skin) {
                final active = skin.slug == tokens.slug;
                return ChoiceChip(
                  avatar: Container(
                    width: 14,
                    height: 14,
                    decoration: BoxDecoration(color: skin.swatch, shape: BoxShape.circle, border: Border.all(color: Colors.black26)),
                  ),
                  label: Text(skin.label, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
                  selected: active,
                  onSelected: (_) {
                    viewModel.applySkin(skin);
                    Navigator.pop(ctx);
                  },
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);

    return CrmAmbientStage(
      tokens: tokens,
      child: LayoutBuilder(
        builder: (context, constraints) {
          final isWide = constraints.maxWidth > 640;

          final content = switch (viewModel.activeTab) {
            LabTab.catalog => CatalogView(viewModel: viewModel, onNotify: (m) => _notify(context, m)),
            LabTab.dashboard => SpatialDashboardView(viewModel: viewModel, onNotify: (m) => _notify(context, m)),
            LabTab.studio => MobileThemeStudioView(viewModel: viewModel, onNotify: (m) => _notify(context, m)),
          };

          if (isWide) {
            return Scaffold(
              backgroundColor: Colors.transparent,
              body: SafeArea(
                child: Row(
                  children: [
                    CrmGlassSidebar(
                      selectedId: viewModel.activeTab.name,
                      glassEnabled: tokens.glassCards,
                      onToggleGlass: viewModel.setGlassCards,
                      onSelect: (id) {
                        final next = LabTab.values.firstWhere((t) => t.name == id, orElse: () => LabTab.catalog);
                        viewModel.setTab(next);
                      },
                      destinations: const [
                        CrmSidebarDestination(id: 'catalog', label: 'Catálogo', icon: Icons.grid_view_rounded, badge: '43'),
                        CrmSidebarDestination(id: 'dashboard', label: 'Dashboard', icon: Icons.dashboard_rounded, badge: '7'),
                        CrmSidebarDestination(id: 'studio', label: 'ThemeStudio', icon: Icons.palette_outlined, badge: '9'),
                      ],
                    ),
                    Expanded(
                      child: Center(
                        child: ConstrainedBox(
                          constraints: const BoxConstraints(maxWidth: 1180),
                          child: Column(
                            children: [
                              _buildTopHeader(context, tokens, showCompactBrand: false),
                              Expanded(child: content),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          }

          return Scaffold(
            backgroundColor: Colors.transparent,
            body: SafeArea(
              bottom: false,
              child: Stack(
                children: [
                  Column(
                    children: [
                      _buildTopHeader(context, tokens, showCompactBrand: true),
                      Expanded(child: content),
                    ],
                  ),
                  Positioned(
                    left: 16,
                    right: 16,
                    bottom: 14,
                    child: SafeArea(
                      top: false,
                      child: _buildFloatingBottomNav(tokens),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildTopHeader(BuildContext context, CrmTokens tokens, {required bool showCompactBrand}) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
      child: CrmGlassSurface(
        tier: CrmGlassTier.chrome,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        borderRadius: tokens.radiusPill,
        child: Row(
          children: [
            if (showCompactBrand) ...[
              Container(
                width: 28,
                height: 28,
                decoration: BoxDecoration(color: tokens.ctaSolidBg, shape: BoxShape.circle),
                child: Icon(Icons.bolt_rounded, color: tokens.ctaSolidFg, size: 17),
              ),
              const SizedBox(width: 8),
            ],
            Expanded(
              child: Text(
                switch (viewModel.activeTab) {
                  LabTab.catalog => 'CRM UI Lab · 43 Controles',
                  LabTab.dashboard => 'Dashboard Espacial · 7 Vistas',
                  LabTab.studio => 'ThemeStudio · 9 Skins',
                },
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: tokens.textPrimary),
              ),
            ),
            InkWell(
              borderRadius: tokens.radiusPill,
              onTap: () => _openQuickSkinPicker(context),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                decoration: BoxDecoration(
                  color: tokens.bgElevated.withValues(alpha: 0.8),
                  borderRadius: tokens.radiusPill,
                  border: Border.all(color: tokens.borderSubtle),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 11,
                      height: 11,
                      decoration: BoxDecoration(color: tokens.swatch, shape: BoxShape.circle, border: Border.all(color: Colors.black26)),
                    ),
                    const SizedBox(width: 5),
                    Text('Skin', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFloatingBottomNav(CrmTokens tokens) {
    const items = [
      (LabTab.catalog, 'Catálogo', Icons.grid_view_rounded),
      (LabTab.dashboard, 'Dashboard', Icons.dashboard_rounded),
      (LabTab.studio, 'Studio', Icons.palette_outlined),
    ];

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 6),
      decoration: BoxDecoration(
        color: tokens.ctaSolidBg,
        borderRadius: tokens.radiusPill,
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.28), blurRadius: 18, offset: const Offset(0, 6))],
      ),
      child: Row(
        children: items.map((item) {
          final active = viewModel.activeTab == item.$1;
          return Expanded(
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: () => viewModel.setTab(item.$1),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                padding: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: active ? tokens.accentPrimary : Colors.transparent,
                  borderRadius: tokens.radiusPill,
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      item.$3,
                      size: 17,
                      color: active ? tokens.accentFg : tokens.ctaSolidFg.withValues(alpha: 0.72),
                    ),
                    const SizedBox(width: 4),
                    Flexible(
                      child: Text(
                        item.$2,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: active ? FontWeight.w800 : FontWeight.w600,
                          color: active ? tokens.accentFg : tokens.ctaSolidFg.withValues(alpha: 0.72),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
