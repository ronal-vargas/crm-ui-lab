import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import '../../domain/models/lab_models.dart';
import '../view_models/lab_view_model.dart';

class SpatialDashboardView extends StatelessWidget {
  const SpatialDashboardView({
    super.key,
    required this.viewModel,
    required this.onNotify,
  });

  final LabViewModel viewModel;
  final ValueChanged<String> onNotify;

  static const List<(DashboardSection, String, IconData)> _sections = [
    (DashboardSection.overview, 'Resumen', Icons.home_rounded),
    (DashboardSection.activity, 'Actividad', Icons.timeline_rounded),
    (DashboardSection.cards, 'Tarjetas 3D', Icons.credit_card_rounded),
    (DashboardSection.invoices, 'Facturas', Icons.receipt_long_rounded),
    (DashboardSection.schedule, 'Agenda', Icons.calendar_month_rounded),
    (DashboardSection.reports, 'Reportes', Icons.bar_chart_rounded),
    (DashboardSection.skins, 'Skins', Icons.palette_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      children: [
        SizedBox(
          height: 44,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            itemCount: _sections.length,
            separatorBuilder: (_, _) => const SizedBox(width: 6),
            itemBuilder: (context, i) {
              final sec = _sections[i];
              final active = viewModel.dashboardSection == sec.$1;
              return ChoiceChip(
                avatar: Icon(
                  sec.$3,
                  size: 15,
                  color: active ? tokens.ctaSolidFg : tokens.textSecondary,
                ),
                label: Text(sec.$2, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
                selected: active,
                showCheckmark: false,
                selectedColor: tokens.ctaSolidBg,
                labelStyle: TextStyle(color: active ? tokens.ctaSolidFg : tokens.textSecondary),
                side: BorderSide(color: active ? tokens.ctaSolidBg : tokens.borderSubtle),
                onSelected: (_) => viewModel.setDashboardSection(sec.$1),
                visualDensity: VisualDensity.compact,
              );
            },
          ),
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 92),
            child: switch (viewModel.dashboardSection) {
              DashboardSection.overview => _buildOverview(tokens),
              DashboardSection.activity => _buildActivity(tokens),
              DashboardSection.cards => _buildCards(),
              DashboardSection.invoices => _buildInvoices(tokens),
              DashboardSection.schedule => CrmGlassSurface(
                  child: CrmSchedulePlanner(onNotify: onNotify),
                ),
              DashboardSection.reports => _buildReports(),
              DashboardSection.skins => _buildSkinsGallery(tokens),
            },
          ),
        ),
      ],
    );
  }

  Widget _buildOverview(CrmTokens tokens) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        CrmGlassSurface(
          child: CrmAiCommandOrbBar(
            hint: 'Ej: "skin volt", "skin refract", "agenda", "cristal"',
            onCommand: (cmd) => onNotify(viewModel.handleAiCommand(cmd)),
          ),
        ),
        const SizedBox(height: 12),
        CrmGlassSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 6,
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Text('Conversor multimoneda', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                  Wrap(
                    spacing: 4,
                    children: ['EUR', 'COP', 'MXN'].map((code) {
                      final active = viewModel.targetCurrency == code;
                      return ChoiceChip(
                        label: Text(code, style: const TextStyle(fontSize: 10.5)),
                        selected: active,
                        onSelected: (_) => viewModel.setTargetCurrency(code),
                        visualDensity: VisualDensity.compact,
                      );
                    }).toList(),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('\$${viewModel.usdAmount.round()} USD', style: tokens.tabularStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                  const Icon(Icons.arrow_forward_rounded, size: 18),
                  Text(
                    '${viewModel.convertedAmount.toStringAsFixed(0)} ${viewModel.targetCurrency}',
                    style: tokens.tabularStyle(fontSize: 17, fontWeight: FontWeight.w800, color: tokens.accentPrimary),
                  ),
                ],
              ),
              Slider(
                value: viewModel.usdAmount,
                min: 200,
                max: 10000,
                activeColor: tokens.accentPrimary,
                onChanged: viewModel.setUsdAmount,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        const CrmGlassSurface(child: CrmRadialSpotlightKpis()),
        const SizedBox(height: 12),
        const CrmGlassSurface(child: CrmInteractiveSparkline()),
        const SizedBox(height: 12),
        const CrmGlassSurface(child: CrmHatchedCashFlowChart()),
        const SizedBox(height: 12),
        const CrmGlassSurface(child: CrmSplitQuotaMeter()),
      ],
    );
  }

  Widget _buildActivity(CrmTokens tokens) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        CrmGlassSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Movimientos recientes', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 10),
              for (final tx in viewModel.ledger)
                Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: tokens.bgElevated.withValues(alpha: 0.6),
                    borderRadius: tokens.radiusMd,
                    border: Border.all(color: tokens.borderSubtle),
                  ),
                  child: Row(
                    children: [
                      CircleAvatar(
                        radius: 17,
                        backgroundColor: tx.isIncome ? tokens.statusOkBg : tokens.statusErrBg,
                        child: Icon(
                          tx.isIncome ? Icons.south_west_rounded : Icons.north_east_rounded,
                          size: 16,
                          color: tx.isIncome ? tokens.statusOkFg : tokens.statusErrFg,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(tx.title, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                            Text('${tx.account} · ${tx.dateLabel}', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
                          ],
                        ),
                      ),
                      Text(
                        '${tx.isIncome ? '+' : '-'}\$${tx.amount.round()}',
                        style: tokens.tabularStyle(fontSize: 13, fontWeight: FontWeight.w700, color: tx.isIncome ? tokens.statusOkFg : tokens.textPrimary),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        CrmLegalPadTaskSheet(onNotify: onNotify),
      ],
    );
  }

  Widget _buildCards() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        CrmGlassSurface(child: CrmCorporateCard3D(onNotify: onNotify)),
        const SizedBox(height: 12),
        CrmTapedStickyNotesBoard(onNotify: onNotify),
      ],
    );
  }

  Widget _buildInvoices(CrmTokens tokens) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        CrmPinnedCorkIndexCards(onNotify: onNotify),
        const SizedBox(height: 12),
        CrmGlassSurface(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Facturas CRM', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 10),
              for (final inv in viewModel.invoices)
                Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: tokens.bgElevated.withValues(alpha: 0.6),
                    borderRadius: tokens.radiusMd,
                    border: Border.all(color: tokens.borderSubtle),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('${inv.number} · ${inv.client}', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                            Text('Vence ${inv.dueDate} · \$${inv.amount.round()}', style: tokens.tabularStyle(fontSize: 11.5, color: tokens.textMuted)),
                          ],
                        ),
                      ),
                      FilledButton.tonal(
                        style: FilledButton.styleFrom(
                          visualDensity: VisualDensity.compact,
                          backgroundColor: inv.paid ? tokens.statusOkBg : tokens.statusWarnBg,
                          foregroundColor: inv.paid ? tokens.statusOkFg : tokens.statusWarnFg,
                        ),
                        onPressed: () {
                          viewModel.toggleInvoicePaid(inv.number);
                          onNotify('${inv.number} marcada como ${inv.paid ? 'PAGADA' : 'Pendiente'}');
                        },
                        child: Text(inv.paid ? 'PAGADA' : 'Cobrar', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800)),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildReports() {
    return const Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        CrmGlassSurface(child: CrmBulletComplianceCard(value: 0.86, target: 0.9)),
        SizedBox(height: 12),
        CrmGlassSurface(child: CrmMonthlyMicroBars()),
        SizedBox(height: 12),
        CrmGlassSurface(child: CrmHatchedCashFlowChart()),
      ],
    );
  }

  Widget _buildSkinsGallery(CrmTokens tokens) {
    return CrmGlassSurface(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Galería rápida (9 skins)', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
          const SizedBox(height: 10),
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
                  onNotify('Skin: ${skin.label}');
                },
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}
