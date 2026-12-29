import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../view_models/lab_view_model.dart';

class MobileThemeStudioView extends StatelessWidget {
  const MobileThemeStudioView({
    super.key,
    required this.viewModel,
    required this.onNotify,
  });

  final LabViewModel viewModel;
  final ValueChanged<String> onNotify;

  void _showExportSheet(BuildContext context, String title, String content) {
    final tokens = CrmTokens.of(context);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: tokens.bgSurface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(tokens.radiusBase + 8))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 22),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(title, style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
            const SizedBox(height: 10),
            Container(
              constraints: const BoxConstraints(maxHeight: 240),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: const Color(0xFF0F1218), borderRadius: tokens.radiusMd),
              child: SingleChildScrollView(
                child: SelectableText(
                  content,
                  style: const TextStyle(color: Color(0xFFE2E8F0), fontSize: 11.5, fontFamily: 'monospace'),
                ),
              ),
            ),
            const SizedBox(height: 10),
            FilledButton.icon(
              style: FilledButton.styleFrom(backgroundColor: tokens.ctaSolidBg, foregroundColor: tokens.ctaSolidFg),
              onPressed: () {
                Clipboard.setData(ClipboardData(text: content));
                Navigator.pop(ctx);
                onNotify('$title copiado');
              },
              icon: const Icon(Icons.copy_rounded, size: 16),
              label: const Text('Copiar código'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final audit = CrmContrast.audit(tokens);

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(12, 8, 12, 92),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Selector de 9 Skins
          CrmGlassSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('9 Skins Oficiales', style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w800, color: tokens.textPrimary)),
                const SizedBox(height: 8),
                LayoutBuilder(
                  builder: (context, constraints) {
                    final cols = constraints.maxWidth >= 520 ? 3 : 2;
                    return GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: CrmPresets.all.length,
                      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: cols,
                        crossAxisSpacing: 8,
                        mainAxisSpacing: 8,
                        childAspectRatio: 2.35,
                      ),
                      itemBuilder: (context, i) {
                        final skin = CrmPresets.all[i];
                        final active = skin.slug == tokens.slug;
                        return InkWell(
                          borderRadius: tokens.radiusMd,
                          onTap: () {
                            viewModel.applySkin(skin);
                            onNotify('Skin activo: ${skin.label}');
                          },
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
                            decoration: BoxDecoration(
                              color: skin.bgSurface,
                              borderRadius: tokens.radiusMd,
                              border: Border.all(
                                color: active ? tokens.accentPrimary : skin.borderSubtle,
                                width: active ? 2.2 : 1,
                              ),
                            ),
                            child: Row(
                              children: [
                                Container(
                                  width: 22,
                                  height: 22,
                                  decoration: BoxDecoration(
                                    color: skin.swatch,
                                    shape: BoxShape.circle,
                                    border: Border.all(color: Colors.black26),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    skin.label,
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: skin.textPrimary),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    );
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          // Opciones de fondo, cristal, densidad y radio
          CrmGlassSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text('Tarjetas de cristal (Glassmorphism)', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                  subtitle: Text('Activa BackdropFilter y borde especular', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
                  value: tokens.glassCards,
                  onChanged: viewModel.setGlassCards,
                ),
                const Divider(height: 14),
                Text('Fondo ambiental (6 motores)', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: CrmBackgroundKind.values.map((bg) {
                    return ChoiceChip(
                      label: Text(bg.name.toUpperCase(), style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700)),
                      selected: tokens.background == bg,
                      onSelected: (_) => viewModel.setBackground(bg),
                      visualDensity: VisualDensity.compact,
                    );
                  }).toList(),
                ),
                if (tokens.background == CrmBackgroundKind.spatial) ...[
                  const SizedBox(height: 10),
                  Text('Escena espacial', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
                  const SizedBox(height: 6),
                  Wrap(
                    spacing: 6,
                    children: CrmSpatialScene.values.map((sc) {
                      return ChoiceChip(
                        label: Text(sc.name, style: const TextStyle(fontSize: 11)),
                        selected: tokens.spatialScene == sc,
                        onSelected: (_) => viewModel.setSpatialScene(sc),
                        visualDensity: VisualDensity.compact,
                      );
                    }).toList(),
                  ),
                ],
                const SizedBox(height: 12),
                Text('Densidad de controles', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  children: [
                    ChoiceChip(
                      label: const Text('Estándar (1.0×)', style: TextStyle(fontSize: 11)),
                      selected: !tokens.isCompact,
                      onSelected: (_) => viewModel.setDensityScale(1.0),
                      visualDensity: VisualDensity.compact,
                    ),
                    ChoiceChip(
                      label: const Text('Compacta (0.78×)', style: TextStyle(fontSize: 11)),
                      selected: tokens.isCompact,
                      onSelected: (_) => viewModel.setDensityScale(0.78),
                      visualDensity: VisualDensity.compact,
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Text('Radio de borde', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  children: [0.0, 6.0, 8.0, 12.0].map((r) {
                    return ChoiceChip(
                      label: Text('${r.round()}px', style: const TextStyle(fontSize: 11)),
                      selected: tokens.radiusBase == r,
                      onSelected: (_) => viewModel.setRadiusBase(r),
                      visualDensity: VisualDensity.compact,
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          // Auditoría en vivo WCAG 2.2 AA + APCA Lc
          CrmGlassSurface(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Auditoría WCAG 2.2 AA + APCA Lc', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: tokens.textPrimary)),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: audit.map((pair) {
                    return Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                      decoration: BoxDecoration(
                        color: pair.passesAa ? tokens.statusOkBg : tokens.statusErrBg,
                        borderRadius: tokens.radiusSm,
                        border: Border.all(color: (pair.passesAa ? tokens.statusOkFg : tokens.statusErrFg).withValues(alpha: 0.3)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(pair.name, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: pair.passesAa ? tokens.statusOkFg : tokens.statusErrFg)),
                          Text(
                            '${pair.ratio.toStringAsFixed(2)}:1 · Lc ${pair.apcaLc.abs().round()} ${pair.passesAa ? 'OK' : 'FAIL'}',
                            style: tokens.tabularStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: pair.passesAa ? tokens.statusOkFg : tokens.statusErrFg),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      style: FilledButton.styleFrom(backgroundColor: tokens.ctaSolidBg, foregroundColor: tokens.ctaSolidFg),
                      onPressed: () => _showExportSheet(context, 'ThemeData (Dart)', tokens.toDartSnippet()),
                      icon: const Icon(Icons.code_rounded, size: 16),
                      label: const Text('Exportar Dart'),
                    ),
                    OutlinedButton.icon(
                      style: OutlinedButton.styleFrom(foregroundColor: tokens.textPrimary, side: BorderSide(color: tokens.borderControl)),
                      onPressed: () => _showExportSheet(context, ':root (CSS)', tokens.toCssRoot()),
                      icon: const Icon(Icons.css_rounded, size: 17),
                      label: const Text('Exportar CSS'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
