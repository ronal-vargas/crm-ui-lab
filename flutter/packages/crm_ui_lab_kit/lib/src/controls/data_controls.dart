import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// Modelo ligero de trato CRM para tablas y tarjetas.
class CrmDealItem {
  CrmDealItem({
    required this.id,
    required this.account,
    required this.stage,
    required this.amount,
    required this.owner,
    this.selected = false,
  });

  final String id;
  final String account;
  String stage;
  int amount;
  final String owner;
  bool selected;
}

/// #24 · Sparkline interactivo de 30 días con scrubbing táctil/puntero.
class CrmInteractiveSparkline extends StatefulWidget {
  const CrmInteractiveSparkline({super.key});

  @override
  State<CrmInteractiveSparkline> createState() => _CrmInteractiveSparklineState();
}

class _CrmInteractiveSparklineState extends State<CrmInteractiveSparkline> {
  static const List<double> _points = [
    18, 22, 20, 26, 25, 31, 29, 34, 33, 39, 37, 44, 41, 46, 52, 49, 55, 61, 58, 64, 69, 66, 74, 78,
  ];
  int? _hoverIdx;

  void _updateIndex(double dx, double width) {
    if (width <= 0) return;
    final idx = ((dx / width) * (_points.length - 1)).round().clamp(0, _points.length - 1);
    setState(() => _hoverIdx = idx);
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final activeIdx = _hoverIdx ?? (_points.length - 1);
    final activeVal = _points[activeIdx];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Ingresos 30d', style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
                Text('\$${activeVal.toStringAsFixed(1)}k', style: tokens.tabularStyle(fontSize: 20, fontWeight: FontWeight.w700)),
              ],
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(color: tokens.statusOkBg, borderRadius: tokens.radiusPill),
              child: Text('+18.4% · Día ${activeIdx + 1}', style: tokens.tabularStyle(fontSize: 11, color: tokens.statusOkFg)),
            ),
          ],
        ),
        const SizedBox(height: 10),
        LayoutBuilder(
          builder: (context, constraints) {
            return GestureDetector(
              onHorizontalDragUpdate: (d) => _updateIndex(d.localPosition.dx, constraints.maxWidth),
              onTapDown: (d) => _updateIndex(d.localPosition.dx, constraints.maxWidth),
              child: MouseRegion(
                onHover: (e) => _updateIndex(e.localPosition.dx, constraints.maxWidth),
                onExit: (_) => setState(() => _hoverIdx = null),
                child: SizedBox(
                  height: 92,
                  width: double.infinity,
                  child: CustomPaint(
                    painter: _SparklinePainter(
                      points: _points,
                      accent: tokens.accentPrimary,
                      surface: tokens.bgSurface,
                      activeIndex: activeIdx,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

class _SparklinePainter extends CustomPainter {
  _SparklinePainter({
    required this.points,
    required this.accent,
    required this.surface,
    required this.activeIndex,
  });

  final List<double> points;
  final Color accent;
  final Color surface;
  final int activeIndex;

  @override
  void paint(Canvas canvas, Size size) {
    final maxV = points.reduce(math.max);
    final minV = points.reduce(math.min);
    final span = math.max(1.0, maxV - minV);

    final coords = List.generate(points.length, (i) {
      final x = (i / (points.length - 1)) * size.width;
      final y = size.height - 10 - ((points[i] - minV) / span) * (size.height - 20);
      return Offset(x, y);
    });

    final line = Path()..moveTo(coords.first.dx, coords.first.dy);
    for (var i = 1; i < coords.length; i++) {
      final prev = coords[i - 1];
      final curr = coords[i];
      final midX = (prev.dx + curr.dx) / 2;
      line.cubicTo(midX, prev.dy, midX, curr.dy, curr.dx, curr.dy);
    }

    final fill = Path.from(line)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();

    canvas.drawPath(
      fill,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [accent.withValues(alpha: 0.28), accent.withValues(alpha: 0.0)],
        ).createShader(Offset.zero & size),
    );
    canvas.drawPath(
      line,
      Paint()
        ..color = accent
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..strokeCap = StrokeCap.round,
    );

    final focus = coords[activeIndex];
    canvas.drawLine(
      Offset(focus.dx, 0),
      Offset(focus.dx, size.height),
      Paint()
        ..color = accent.withValues(alpha: 0.35)
        ..strokeWidth = 1,
    );
    canvas.drawCircle(focus, 5, Paint()..color = accent);
    canvas.drawCircle(focus, 2.5, Paint()..color = surface);
  }

  @override
  bool shouldRepaint(covariant _SparklinePainter oldDelegate) =>
      oldDelegate.activeIndex != activeIndex || oldDelegate.accent != accent;
}

/// #25 · Micro-barras mensuales interactivas (12 meses).
class CrmMonthlyMicroBars extends StatefulWidget {
  const CrmMonthlyMicroBars({super.key});

  @override
  State<CrmMonthlyMicroBars> createState() => _CrmMonthlyMicroBarsState();
}

class _CrmMonthlyMicroBarsState extends State<CrmMonthlyMicroBars> {
  static const List<String> _months = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  static const List<int> _values = [28, 34, 30, 42, 48, 44, 52, 56, 61, 58, 72, 68];
  int _selected = 10;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final maxV = _values.reduce(math.max);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Cierres 2026', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
            Text('Mes ${_months[_selected]} · \$${_values[_selected]}k', style: tokens.tabularStyle(fontSize: 12.5, color: tokens.accentPrimary)),
          ],
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 82,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: List.generate(_values.length, (i) {
              final active = i == _selected;
              final h = (_values[i] / maxV) * 58 + 8;
              return Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selected = i),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 220),
                        height: h,
                        margin: const EdgeInsets.symmetric(horizontal: 2),
                        decoration: BoxDecoration(
                          color: active ? tokens.accentPrimary : tokens.borderSubtle,
                          borderRadius: BorderRadius.vertical(top: Radius.circular(math.min(6, tokens.radiusBase))),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        _months[i],
                        style: TextStyle(fontSize: 10, fontWeight: active ? FontWeight.w700 : FontWeight.w500, color: active ? tokens.textPrimary : tokens.textMuted),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ),
        ),
      ],
    );
  }
}

/// #26 · Bullet chart de cumplimiento Stephen Few y anillo de progreso.
class CrmBulletComplianceCard extends StatelessWidget {
  const CrmBulletComplianceCard({super.key, this.value = 0.84, this.target = 0.9});

  final double value;
  final double target;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Row(
      children: [
        SizedBox(
          width: 68,
          height: 68,
          child: CustomPaint(
            painter: _RingPainter(value: value, track: tokens.bgElevated, accent: tokens.accentPrimary),
            child: Center(
              child: Text('${(value * 100).round()}%', style: tokens.tabularStyle(fontSize: 14, fontWeight: FontWeight.w700)),
            ),
          ),
        ),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Cumplimiento de cuota Q4', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 3),
              Text('Meta: ${(target * 100).round()}% · Actual: ${(value * 100).round()}%', style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
              const SizedBox(height: 10),
              LayoutBuilder(
                builder: (context, constraints) {
                  return Stack(
                    children: [
                      Container(
                        height: 16,
                        width: constraints.maxWidth,
                        decoration: BoxDecoration(color: tokens.bgElevated, borderRadius: tokens.radiusSm),
                      ),
                      Container(
                        height: 16,
                        width: constraints.maxWidth * value.clamp(0, 1),
                        decoration: BoxDecoration(color: tokens.accentPrimary, borderRadius: tokens.radiusSm),
                      ),
                      Positioned(
                        left: (constraints.maxWidth * target.clamp(0, 1)) - 1.5,
                        top: -2,
                        bottom: -2,
                        child: Container(width: 3, color: tokens.textPrimary),
                      ),
                    ],
                  );
                },
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter({required this.value, required this.track, required this.accent});

  final double value;
  final Color track;
  final Color accent;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.shortestSide - 10) / 2;
    final bgPaint = Paint()
      ..color = track
      ..style = PaintingStyle.stroke
      ..strokeWidth = 8;
    final fgPaint = Paint()
      ..color = accent
      ..style = PaintingStyle.stroke
      ..strokeWidth = 8
      ..strokeCap = StrokeCap.round;
    canvas.drawCircle(center, radius, bgPaint);
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      math.pi * 2 * value.clamp(0.0, 1.0),
      false,
      fgPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _RingPainter oldDelegate) =>
      oldDelegate.value != value || oldDelegate.accent != accent;
}

/// #27 · Tarjeta Kanban de trato con avance rápido de etapa.
class CrmKanbanDealCard extends StatefulWidget {
  const CrmKanbanDealCard({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmKanbanDealCard> createState() => _CrmKanbanDealCardState();
}

class _CrmKanbanDealCardState extends State<CrmKanbanDealCard> {
  static const List<String> _stages = ['Calificado', 'Propuesta', 'Negociación', 'Ganado'];
  int _idx = 2;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final stage = _stages[_idx];
    final isWon = stage == 'Ganado';

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: tokens.bgElevated.withValues(alpha: 0.65),
        borderRadius: tokens.radiusMd,
        border: Border.all(color: tokens.borderSubtle),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: isWon ? tokens.statusOkBg : (tokens.id == CrmSkinId.crmV2Volt ? tokens.voltHighlight : tokens.accentSelection),
                  borderRadius: tokens.radiusPill,
                ),
                child: Text(
                  stage,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: isWon ? tokens.statusOkFg : (tokens.id == CrmSkinId.crmV2Volt ? const Color(0xFF0F0F0E) : tokens.accentPrimary),
                  ),
                ),
              ),
              Text('SLA 2d', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
            ],
          ),
          const SizedBox(height: 8),
          Text('Migración Cloud — Grupo Andino', style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
          const SizedBox(height: 4),
          Text(r'$42,800 · Ronal Vargas', style: tokens.tabularStyle(fontSize: 12.5, color: tokens.textSecondary)),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Cierre: 30 Dic', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
              TextButton.icon(
                style: TextButton.styleFrom(visualDensity: VisualDensity.compact, foregroundColor: tokens.accentPrimary),
                onPressed: () {
                  setState(() => _idx = (_idx + 1) % _stages.length);
                  widget.onNotify?.call('Etapa actualizada a ${_stages[_idx]}');
                },
                icon: const Icon(Icons.arrow_forward_rounded, size: 15),
                label: Text(isWon ? 'Reiniciar' : 'Avanzar', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// #28 · Tabla CRM interactiva adaptable a móvil con selección múltiple.
class CrmInlineDataTable extends StatefulWidget {
  const CrmInlineDataTable({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmInlineDataTable> createState() => _CrmInlineDataTableState();
}

class _CrmInlineDataTableState extends State<CrmInlineDataTable> {
  final List<CrmDealItem> _rows = [
    CrmDealItem(id: '1', account: 'Grupo Andino', stage: 'Negociación', amount: 42800, owner: 'RV'),
    CrmDealItem(id: '2', account: 'Solaris Tech', stage: 'Propuesta', amount: 28500, owner: 'ER'),
    CrmDealItem(id: '3', account: 'Banco Meridiano', stage: 'Ganado', amount: 64000, owner: 'CM'),
    CrmDealItem(id: '4', account: 'Norte Logística', stage: 'Calificado', amount: 19200, owner: 'AB'),
  ];

  bool _sortDesc = true;

  void _toggleSort() {
    setState(() {
      _sortDesc = !_sortDesc;
      _rows.sort((a, b) => _sortDesc ? b.amount.compareTo(a.amount) : a.amount.compareTo(b.amount));
    });
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final selectedCount = _rows.where((r) => r.selected).length;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              selectedCount > 0 ? '$selectedCount seleccionados' : '4 tratos activos',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: selectedCount > 0 ? tokens.accentPrimary : tokens.textMuted),
            ),
            TextButton.icon(
              style: TextButton.styleFrom(visualDensity: VisualDensity.compact, foregroundColor: tokens.textPrimary),
              onPressed: _toggleSort,
              icon: Icon(_sortDesc ? Icons.arrow_downward_rounded : Icons.arrow_upward_rounded, size: 15),
              label: const Text('Monto', style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
            ),
          ],
        ),
        const SizedBox(height: 6),
        for (final row in _rows)
          Container(
            margin: const EdgeInsets.only(bottom: 6),
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            decoration: BoxDecoration(
              color: row.selected ? tokens.accentSelection : tokens.bgElevated.withValues(alpha: 0.55),
              borderRadius: tokens.radiusMd,
              border: Border.all(color: row.selected ? tokens.accentPrimary : tokens.borderSubtle),
            ),
            child: Row(
              children: [
                Checkbox(
                  value: row.selected,
                  visualDensity: VisualDensity.compact,
                  activeColor: tokens.accentPrimary,
                  onChanged: (v) => setState(() => row.selected = v ?? false),
                ),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(row.account, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                      Text(row.stage, style: TextStyle(fontSize: 11, color: tokens.textMuted)),
                    ],
                  ),
                ),
                Text(
                  '\$${row.amount}',
                  style: tokens.tabularStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary),
                ),
              ],
            ),
          ),
        if (selectedCount > 0)
          Align(
            alignment: Alignment.centerRight,
            child: FilledButton.icon(
              style: FilledButton.styleFrom(
                backgroundColor: tokens.ctaSolidBg,
                foregroundColor: tokens.ctaSolidFg,
                visualDensity: VisualDensity.compact,
              ),
              onPressed: () {
                setState(() {
                  for (final r in _rows.where((e) => e.selected)) {
                    r.stage = 'Ganado';
                    r.selected = false;
                  }
                });
                widget.onNotify?.call('Tratos marcados como Ganado');
              },
              icon: const Icon(Icons.check_rounded, size: 16),
              label: const Text('Marcar ganado', style: TextStyle(fontSize: 12)),
            ),
          ),
      ],
    );
  }
}

/// #29 · Acordeón de propiedades CRM con AnimatedSize suave.
class CrmPropertyAccordion extends StatefulWidget {
  const CrmPropertyAccordion({super.key});

  @override
  State<CrmPropertyAccordion> createState() => _CrmPropertyAccordionState();
}

class _CrmPropertyAccordionState extends State<CrmPropertyAccordion> {
  int _openIndex = 0;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    const sections = [
      ('Facturación', 'Razón social: Grupo Andino S.A. · Plazo Net-30 · Moneda USD'),
      ('Stakeholders', 'CFO: Elena Rivas · Líder TI: Carlos Mena · Sponsor: Dirección'),
      ('Requisitos de seguridad', 'SSO SAML 2.0, cifrado TLS 1.3 y respaldo regional diario.'),
    ];

    return Column(
      children: List.generate(sections.length, (i) {
        final open = _openIndex == i;
        return Container(
          margin: const EdgeInsets.only(bottom: 6),
          decoration: BoxDecoration(
            color: tokens.bgElevated.withValues(alpha: 0.5),
            borderRadius: tokens.radiusMd,
            border: Border.all(color: tokens.borderSubtle),
          ),
          child: Column(
            children: [
              InkWell(
                borderRadius: tokens.radiusMd,
                onTap: () => setState(() => _openIndex = open ? -1 : i),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(sections[i].$1, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
                      Icon(open ? Icons.expand_less_rounded : Icons.expand_more_rounded, size: 18, color: tokens.textMuted),
                    ],
                  ),
                ),
              ),
              AnimatedSize(
                duration: const Duration(milliseconds: 200),
                curve: Curves.easeOutCubic,
                child: open
                    ? Padding(
                        padding: const EdgeInsets.fromLTRB(12, 0, 12, 10),
                        child: Text(sections[i].$2, style: TextStyle(fontSize: 12, color: tokens.textSecondary)),
                      )
                    : const SizedBox.shrink(),
              ),
            ],
          ),
        );
      }),
    );
  }
}

/// #30 · Tabs con indicador deslizante (`Actividad`, `Notas`, `Archivos`).
class CrmSlidingTabs extends StatefulWidget {
  const CrmSlidingTabs({super.key});

  @override
  State<CrmSlidingTabs> createState() => _CrmSlidingTabsState();
}

class _CrmSlidingTabsState extends State<CrmSlidingTabs> {
  int _tab = 0;
  static const List<String> _tabs = ['Actividad', 'Notas', 'Archivos'];
  static const List<String> _bodies = [
    'Llamada completada hoy a las 10:30 AM. Próximo paso: enviar redline legal.',
    'Confirmar si requieren soporte dedicado en fines de semana para lanzamiento.',
    'MSA_v3_Final.pdf (1.2 MB) · Matriz_SLA.xlsx (410 KB)',
  ];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: List.generate(_tabs.length, (i) {
            final active = i == _tab;
            return Expanded(
              child: InkWell(
                onTap: () => setState(() => _tab = i),
                child: Column(
                  children: [
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Text(
                        _tabs[i],
                        style: TextStyle(fontSize: 12.5, fontWeight: active ? FontWeight.w700 : FontWeight.w500, color: active ? tokens.accentPrimary : tokens.textMuted),
                      ),
                    ),
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      height: 2.5,
                      color: active ? tokens.accentPrimary : tokens.borderSubtle,
                    ),
                  ],
                ),
              ),
            );
          }),
        ),
        const SizedBox(height: 10),
        Text(_bodies[_tab], style: TextStyle(fontSize: 12.5, color: tokens.textSecondary)),
      ],
    );
  }
}
