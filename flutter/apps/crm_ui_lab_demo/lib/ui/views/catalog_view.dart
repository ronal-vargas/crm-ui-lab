import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../view_models/lab_view_model.dart';

class CatalogView extends StatelessWidget {
  const CatalogView({
    super.key,
    required this.viewModel,
    required this.onNotify,
  });

  final LabViewModel viewModel;
  final ValueChanged<String> onNotify;

  void _showSnippetSheet(BuildContext context, CrmCatalogEntry entry) {
    final tokens = CrmTokens.of(context);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: tokens.bgSurface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(tokens.radiusBase + 8)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 22),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('#${entry.number} · ${entry.title}', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
            const SizedBox(height: 6),
            Text('Código Dart listo para copiar en cualquier app Flutter:', style: TextStyle(fontSize: 12, color: tokens.textMuted)),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFF0F1218),
                borderRadius: tokens.radiusMd,
                border: Border.all(color: tokens.borderSubtle),
              ),
              child: SelectableText(
                "import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';\n\n${entry.codeSnippet}",
                style: const TextStyle(color: Color(0xFFE2E8F0), fontSize: 12, fontFamily: 'monospace'),
              ),
            ),
            const SizedBox(height: 12),
            FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: tokens.ctaSolidBg,
                foregroundColor: tokens.ctaSolidFg,
                shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
              ),
              onPressed: () {
                Clipboard.setData(ClipboardData(text: entry.codeSnippet));
                Navigator.pop(ctx);
                onNotify('Snippet #${entry.number} copiado');
              },
              icon: const Icon(Icons.copy_rounded, size: 17),
              label: const Text('Copiar Dart'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final entries = viewModel.filteredCatalog;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 6),
          child: TextField(
            onChanged: viewModel.setSearchQuery,
            decoration: InputDecoration(
              prefixIcon: Icon(Icons.search_rounded, size: 19, color: tokens.textMuted),
              hintText: 'Filtrar 43 controles (ej. #40, postit, agenda, 3d)...',
              suffixIcon: viewModel.searchQuery.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.close_rounded, size: 17),
                      onPressed: () => viewModel.setSearchQuery(''),
                    )
                  : null,
            ),
          ),
        ),
        SizedBox(
          height: 40,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            itemCount: kCrmCategories.length,
            separatorBuilder: (_, _) => const SizedBox(width: 6),
            itemBuilder: (context, i) {
              final cat = kCrmCategories.entries.elementAt(i);
              final active = viewModel.selectedCategory == cat.key;
              return ChoiceChip(
                label: Text(cat.value, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
                selected: active,
                selectedColor: tokens.id == CrmSkinId.crmV2Volt ? tokens.voltHighlight : tokens.accentSelection,
                labelStyle: TextStyle(
                  color: active
                      ? (tokens.id == CrmSkinId.crmV2Volt ? const Color(0xFF0F0F0E) : tokens.accentPrimary)
                      : tokens.textSecondary,
                ),
                side: BorderSide(color: active ? tokens.accentPrimary : tokens.borderSubtle),
                onSelected: (_) => viewModel.setCategory(cat.key),
                visualDensity: VisualDensity.compact,
              );
            },
          ),
        ),
        const SizedBox(height: 6),
        Expanded(
          child: entries.isEmpty
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(Icons.search_off_rounded, size: 36, color: tokens.textMuted),
                      const SizedBox(height: 8),
                      Text('Sin coincidencias para "${viewModel.searchQuery}"', style: TextStyle(color: tokens.textSecondary)),
                    ],
                  ),
                )
              : LayoutBuilder(
                  builder: (context, constraints) {
                    final twoCols = constraints.maxWidth >= 780;
                    if (!twoCols) {
                      return ListView.builder(
                        padding: const EdgeInsets.fromLTRB(12, 6, 12, 92),
                        itemCount: entries.length,
                        itemBuilder: (context, i) => Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: _buildCard(context, tokens, entries[i]),
                        ),
                      );
                    }
                    final rows = (entries.length / 2).ceil();
                    return ListView.builder(
                      padding: const EdgeInsets.fromLTRB(12, 6, 12, 32),
                      itemCount: rows,
                      itemBuilder: (context, rowIdx) {
                        final left = entries[rowIdx * 2];
                        final rightIdx = rowIdx * 2 + 1;
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(child: _buildCard(context, tokens, left)),
                              const SizedBox(width: 12),
                              Expanded(
                                child: rightIdx < entries.length
                                    ? _buildCard(context, tokens, entries[rightIdx])
                                    : const SizedBox.shrink(),
                              ),
                            ],
                          ),
                        );
                      },
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildCard(BuildContext context, CrmTokens tokens, CrmCatalogEntry entry) {
    return CrmGlassSurface(
      enableBackdropBlur: false,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: tokens.accentSelection,
                  borderRadius: tokens.radiusSm,
                ),
                child: Text(
                  '#${entry.number}',
                  style: tokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w800, color: tokens.accentPrimary),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(entry.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                    Text(entry.subtitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, color: tokens.textMuted)),
                  ],
                ),
              ),
              IconButton(
                tooltip: 'Ver código Dart',
                visualDensity: VisualDensity.compact,
                icon: Icon(Icons.code_rounded, size: 19, color: tokens.accentPrimary),
                onPressed: () => _showSnippetSheet(context, entry),
              ),
            ],
          ),
          const Divider(height: 18),
          entry.builder(context, onNotify),
        ],
      ),
    );
  }
}
