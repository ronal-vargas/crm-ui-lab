import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../tokens/crm_tokens.dart';

/// #34 · Barra de comandos IA con orbe animado de 3 lóbulos.
class CrmAiCommandOrbBar extends StatefulWidget {
  const CrmAiCommandOrbBar({
    super.key,
    this.onCommand,
    this.hint = 'Ordena: "skin volt", "skin refract", "cristal"...',
  });

  final ValueChanged<String>? onCommand;
  final String hint;

  @override
  State<CrmAiCommandOrbBar> createState() => _CrmAiCommandOrbBarState();
}

class _CrmAiCommandOrbBarState extends State<CrmAiCommandOrbBar> with SingleTickerProviderStateMixin {
  late final AnimationController _orbCtrl;
  final _input = TextEditingController();
  String _lastReply = 'Listo para recibir órdenes en lenguaje natural.';

  @override
  void initState() {
    super.initState();
    _orbCtrl = AnimationController(vsync: this, duration: const Duration(seconds: 6))..repeat();
  }

  void _submit(String raw) {
    final cmd = raw.trim();
    if (cmd.isEmpty) return;
    setState(() => _lastReply = 'Comando ejecutado: "$cmd"');
    widget.onCommand?.call(cmd);
    _input.clear();
  }

  @override
  void dispose() {
    _orbCtrl.dispose();
    _input.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          decoration: BoxDecoration(
            color: tokens.bgElevated.withValues(alpha: tokens.glassCards ? 0.65 : 1.0),
            borderRadius: tokens.radiusPill,
            border: Border.all(color: tokens.borderSubtle),
          ),
          child: Row(
            children: [
              SizedBox(
                width: 30,
                height: 30,
                child: AnimatedBuilder(
                  animation: _orbCtrl,
                  builder: (_, __) => CustomPaint(
                    painter: _AiOrbPainter(t: _orbCtrl.value * math.pi * 2, accent: tokens.accentPrimary),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _input,
                  onSubmitted: _submit,
                  decoration: InputDecoration(
                    hintText: widget.hint,
                    filled: false,
                    border: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(vertical: 8),
                  ),
                ),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                icon: Icon(Icons.arrow_upward_rounded, size: 18, color: tokens.accentPrimary),
                onPressed: () => _submit(_input.text),
              ),
            ],
          ),
        ),
        const SizedBox(height: 6),
        Text(_lastReply, style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
      ],
    );
  }
}

class _AiOrbPainter extends CustomPainter {
  _AiOrbPainter({required this.t, required this.accent});

  final double t;
  final Color accent;

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.shortestSide / 2;
    canvas.drawCircle(c, r, Paint()..color = const Color(0xFF0E131A));
    final lobes = [
      (Offset(math.cos(t) * 4, math.sin(t) * 4), accent),
      (Offset(math.cos(t + 2.1) * 4, math.sin(t + 2.1) * 4), const Color(0xFF38BDF8)),
      (Offset(math.cos(t + 4.2) * 4, math.sin(t + 4.2) * 4), const Color(0xFFA78BFA)),
    ];
    for (final l in lobes) {
      final p = c + l.$1;
      canvas.drawCircle(
        p,
        r * 0.65,
        Paint()
          ..shader = RadialGradient(colors: [l.$2.withValues(alpha: 0.9), l.$2.withValues(alpha: 0.0)])
              .createShader(Rect.fromCircle(center: p, radius: r * 0.65)),
      );
    }
  }

  @override
  bool shouldRepaint(covariant _AiOrbPainter oldDelegate) => oldDelegate.t != t || oldDelegate.accent != accent;
}

/// #35 · Rejilla 2×2 de KPIs con foco radial animado al tocar.
class CrmRadialSpotlightKpis extends StatefulWidget {
  const CrmRadialSpotlightKpis({super.key});

  @override
  State<CrmRadialSpotlightKpis> createState() => _CrmRadialSpotlightKpisState();
}

class _CrmRadialSpotlightKpisState extends State<CrmRadialSpotlightKpis> {
  int _active = 0;
  static const List<(String, String, String)> _kpis = [
    ('MRR Activo', r'$148.4k', '+14.2%'),
    ('Pipeline', r'$412.0k', '18 tratos'),
    ('Conversión', '31.8%', '+3.4 pts'),
    ('Retención', '96.4%', 'Top 5%'),
  ];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: _kpis.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 8,
        mainAxisSpacing: 8,
        childAspectRatio: 1.55,
      ),
      itemBuilder: (context, i) {
        final active = _active == i;
        final kpi = _kpis[i];
        return GestureDetector(
          onTap: () => setState(() => _active = i),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 240),
            curve: Curves.easeOutCubic,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: active ? tokens.accentPrimary : tokens.bgElevated.withValues(alpha: 0.72),
              borderRadius: tokens.radiusMd,
              border: Border.all(color: active ? tokens.accentPrimary : tokens.borderSubtle),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(kpi.$1, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: active ? tokens.accentFg.withValues(alpha: 0.85) : tokens.textMuted)),
                Text(kpi.$2, maxLines: 1, overflow: TextOverflow.ellipsis, style: tokens.tabularStyle(fontSize: 18, fontWeight: FontWeight.w700, color: active ? tokens.accentFg : tokens.textPrimary)),
                Text(kpi.$3, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: active ? tokens.accentFg.withValues(alpha: 0.92) : tokens.statusOkFg)),
              ],
            ),
          ),
        );
      },
    );
  }
}

/// #36 · Flujo de caja 12 meses con barras rayadas diagonales (45°).
class CrmHatchedCashFlowChart extends StatefulWidget {
  const CrmHatchedCashFlowChart({super.key});

  @override
  State<CrmHatchedCashFlowChart> createState() => _CrmHatchedCashFlowChartState();
}

class _CrmHatchedCashFlowChartState extends State<CrmHatchedCashFlowChart> {
  bool _showIncome = true;
  bool _showExpense = true;
  int _selected = 5;

  static const List<String> _months = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  static const List<double> _inc = [42, 48, 45, 58, 64, 72, 68, 76, 82, 79, 91, 95];
  static const List<double> _exp = [28, 31, 29, 34, 38, 41, 36, 42, 45, 44, 49, 52];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 8,
          runSpacing: 6,
          children: [
            FilterChip(
              label: const Text('Ingresos'),
              selected: _showIncome,
              onSelected: (v) => setState(() => _showIncome = v),
              selectedColor: tokens.accentSelection,
              visualDensity: VisualDensity.compact,
            ),
            FilterChip(
              label: const Text('Gastos (rayado)'),
              selected: _showExpense,
              onSelected: (v) => setState(() => _showExpense = v),
              selectedColor: tokens.bgElevated,
              visualDensity: VisualDensity.compact,
            ),
          ],
        ),
        const SizedBox(height: 8),
        Text(
          'Mes ${_months[_selected]} · Ingresos \$${_inc[_selected].round()}k · Gastos \$${_exp[_selected].round()}k',
          style: tokens.tabularStyle(fontSize: 11.5, color: tokens.textSecondary),
        ),
        const SizedBox(height: 8),
        SizedBox(
          height: 110,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: List.generate(_months.length, (i) {
              return Expanded(
                child: GestureDetector(
                  onTap: () => setState(() => _selected = i),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.end,
                    children: [
                      Expanded(
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            if (_showIncome)
                              Container(
                                width: 6,
                                height: (_inc[i] / 100) * 84,
                                decoration: BoxDecoration(
                                  color: i == _selected ? tokens.accentPrimary : tokens.accentPrimary.withValues(alpha: 0.65),
                                  borderRadius: const BorderRadius.vertical(top: Radius.circular(3)),
                                ),
                              ),
                            if (_showIncome && _showExpense) const SizedBox(width: 2),
                            if (_showExpense)
                              SizedBox(
                                width: 6,
                                height: (_exp[i] / 100) * 84,
                                child: CustomPaint(
                                  painter: _HatchedBarPainter(
                                    color: tokens.textMuted.withValues(alpha: i == _selected ? 0.9 : 0.45),
                                  ),
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(_months[i], style: TextStyle(fontSize: 9.5, fontWeight: i == _selected ? FontWeight.w700 : FontWeight.w500, color: tokens.textMuted)),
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

class _HatchedBarPainter extends CustomPainter {
  _HatchedBarPainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final rrect = RRect.fromRectAndCorners(
      Offset.zero & size,
      topLeft: const Radius.circular(3),
      topRight: const Radius.circular(3),
    );
    canvas.save();
    canvas.clipRRect(rrect);
    canvas.drawRect(Offset.zero & size, Paint()..color = color.withValues(alpha: 0.14));
    final stripe = Paint()
      ..color = color
      ..strokeWidth = 1.4;
    for (double y = -size.width; y < size.height + size.width; y += 5) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y + size.width), stripe);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _HatchedBarPainter oldDelegate) => oldDelegate.color != color;
}

/// #37 · Medidor de cuota dividido (Liquidado + Pendiente rayado).
class CrmSplitQuotaMeter extends StatelessWidget {
  const CrmSplitQuotaMeter({super.key, this.settled = 0.58, this.pending = 0.24});

  final double settled;
  final double pending;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Meta anual de cobranza', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
            Text('${((settled + pending) * 100).round()}%', style: tokens.tabularStyle(fontSize: 12.5, color: tokens.accentPrimary)),
          ],
        ),
        const SizedBox(height: 8),
        ClipRRect(
          borderRadius: tokens.radiusPill,
          child: SizedBox(
            height: 18,
            child: LayoutBuilder(
              builder: (context, constraints) {
                final w = constraints.maxWidth;
                return Stack(
                  children: [
                    Container(width: w, color: tokens.bgElevated),
                    Positioned(
                      left: w * settled,
                      width: w * pending,
                      top: 0,
                      bottom: 0,
                      child: CustomPaint(painter: _HatchedBarPainter(color: tokens.accentPrimary)),
                    ),
                    Container(width: w * settled, color: tokens.accentPrimary),
                  ],
                );
              },
            ),
          ),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 12,
          children: [
            Text('Cobrado: ${(settled * 100).round()}%', style: TextStyle(fontSize: 11.5, color: tokens.textSecondary)),
            Text('Pendiente (rayado): ${(pending * 100).round()}%', style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
          ],
        ),
      ],
    );
  }
}

/// #38 · Tarjeta Corporativa 3D con giro 180°, 5 acabados y efecto Congelar.
class CrmCorporateCard3D extends StatefulWidget {
  const CrmCorporateCard3D({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmCorporateCard3D> createState() => _CrmCorporateCard3DState();
}

class _CrmCorporateCard3DState extends State<CrmCorporateCard3D> with SingleTickerProviderStateMixin {
  late final AnimationController _flipCtrl;
  bool _showBack = false;
  bool _frozen = false;
  int _finishIdx = 0;
  double _limit = 9000;

  static const List<(String, List<Color>)> _finishes = [
    ('Obsidiana', [Color(0xFF14181F), Color(0xFF283142)]),
    ('Esmeralda', [Color(0xFF0A4D44), Color(0xFF11998E)]),
    ('Terracota', [Color(0xFF9A3412), Color(0xFFEA580C)]),
    ('Titanio', [Color(0xFF475569), Color(0xFF94A3B8)]),
    ('Lumen', [Color(0xFF1B2406), Color(0xFF536B00)]),
  ];

  @override
  void initState() {
    super.initState();
    _flipCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 520));
  }

  void _flip() {
    _showBack = !_showBack;
    if (_showBack) {
      _flipCtrl.forward();
    } else {
      _flipCtrl.reverse();
    }
  }

  @override
  void dispose() {
    _flipCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final finish = _finishes[_finishIdx];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        GestureDetector(
          onTap: _flip,
          child: AnimatedBuilder(
            animation: _flipCtrl,
            builder: (context, _) {
              final angle = _flipCtrl.value * math.pi;
              final isBack = angle > math.pi / 2;
              return Transform(
                alignment: Alignment.center,
                transform: Matrix4.identity()
                  ..setEntry(3, 2, 0.0012)
                  ..rotateY(angle),
                child: isBack
                    ? Transform(
                        alignment: Alignment.center,
                        transform: Matrix4.rotationY(math.pi),
                        child: _buildBack(finish.$2),
                      )
                    : _buildFront(finish.$2),
              );
            },
          ),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            ...List.generate(_finishes.length, (i) {
              return InkWell(
                borderRadius: BorderRadius.circular(999),
                onTap: () => setState(() => _finishIdx = i),
                child: Container(
                  width: 24,
                  height: 24,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(colors: _finishes[i].$2),
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: _finishIdx == i ? tokens.accentPrimary : Colors.transparent,
                      width: 2,
                    ),
                  ),
                ),
              );
            }),
            const SizedBox(width: 6),
            OutlinedButton.icon(
              style: OutlinedButton.styleFrom(visualDensity: VisualDensity.compact, foregroundColor: tokens.textPrimary),
              onPressed: _flip,
              icon: const Icon(Icons.flip_rounded, size: 15),
              label: const Text('Girar', style: TextStyle(fontSize: 11.5)),
            ),
            FilledButton.tonalIcon(
              style: FilledButton.styleFrom(
                visualDensity: VisualDensity.compact,
                backgroundColor: _frozen ? tokens.statusInfoBg : tokens.bgElevated,
                foregroundColor: _frozen ? tokens.statusInfoFg : tokens.textPrimary,
              ),
              onPressed: () {
                setState(() => _frozen = !_frozen);
                widget.onNotify?.call(_frozen ? 'Tarjeta congelada' : 'Tarjeta reactivada');
              },
              icon: Icon(_frozen ? Icons.ac_unit_rounded : Icons.lock_open_rounded, size: 15),
              label: Text(_frozen ? 'Congelada' : 'Congelar', style: const TextStyle(fontSize: 11.5)),
            ),
          ],
        ),
        const SizedBox(height: 6),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Límite mensual', style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
            Text('\$${_limit.round()} USD', style: tokens.tabularStyle(fontSize: 12, color: tokens.textPrimary)),
          ],
        ),
        Slider(
          value: _limit,
          min: 1000,
          max: 25000,
          divisions: 24,
          activeColor: tokens.accentPrimary,
          onChanged: (v) => setState(() => _limit = v),
        ),
      ],
    );
  }

  Widget _buildFront(List<Color> colors) {
    return Container(
      height: 176,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.25), blurRadius: 16, offset: const Offset(0, 8))],
      ),
      child: Stack(
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('CRM CORP', style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
                  Icon(_frozen ? Icons.ac_unit_rounded : Icons.contactless_rounded, color: Colors.white70, size: 22),
                ],
              ),
              Container(
                width: 38,
                height: 26,
                decoration: BoxDecoration(
                  color: const Color(0xFFE9C46A),
                  borderRadius: BorderRadius.circular(5),
                ),
              ),
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('4821  ••••  ••••  9042', style: TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w600, letterSpacing: 1.8)),
                  SizedBox(height: 6),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('RONAL VARGAS', style: TextStyle(color: Colors.white70, fontSize: 11, letterSpacing: 1.2)),
                      Text('12/29', style: TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                    ],
                  ),
                ],
              ),
            ],
          ),
          if (_frozen)
            Positioned.fill(
              child: Container(
                decoration: BoxDecoration(
                  color: const Color(0xFFBAE6FD).withValues(alpha: 0.28),
                  borderRadius: BorderRadius.circular(14),
                ),
                alignment: Alignment.center,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.90),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: const Text('CONGELADA', style: TextStyle(color: Color(0xFF0C4A6E), fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 1.2)),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildBack(List<Color> colors) {
    return Container(
      height: 176,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18),
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 22),
          Container(height: 36, color: Colors.black.withValues(alpha: 0.72)),
          const Spacer(),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
            child: Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.9), borderRadius: BorderRadius.circular(6)),
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('CVV', style: TextStyle(color: Color(0xFF475569), fontSize: 11, fontWeight: FontWeight.w700)),
                        Text('847', style: TextStyle(color: Color(0xFF0F172A), fontSize: 14, fontWeight: FontWeight.w800, letterSpacing: 2)),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filledTonal(
                  onPressed: () {
                    Clipboard.setData(const ClipboardData(text: '847'));
                    widget.onNotify?.call('CVV copiado al portapapeles');
                  },
                  icon: const Icon(Icons.copy_rounded, size: 17),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// #39 · Dock flotante espacial con pill deslizante y botón `+` rotatorio 135°.
class CrmSpatialFloatingDock extends StatefulWidget {
  const CrmSpatialFloatingDock({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmSpatialFloatingDock> createState() => _CrmSpatialFloatingDockState();
}

class _CrmSpatialFloatingDockState extends State<CrmSpatialFloatingDock> {
  int _active = 0;
  bool _menuOpen = false;
  static const List<IconData> _icons = [
    Icons.home_rounded,
    Icons.credit_card_rounded,
    Icons.calendar_month_rounded,
    Icons.bar_chart_rounded,
  ];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (_menuOpen)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Wrap(
              spacing: 6,
              children: ['Nuevo trato', 'Nota rápida', 'Exportar'].map((a) {
                return ActionChip(
                  label: Text(a, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
                  onPressed: () {
                    setState(() => _menuOpen = false);
                    widget.onNotify?.call('Acción rápida: $a');
                  },
                );
              }).toList(),
            ),
          ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          decoration: BoxDecoration(
            color: tokens.ctaSolidBg,
            borderRadius: tokens.radiusPill,
            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.24), blurRadius: 16, offset: const Offset(0, 6))],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              ...List.generate(_icons.length, (i) {
                final active = _active == i;
                return GestureDetector(
                  onTap: () => setState(() => _active = i),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    width: 40,
                    height: 36,
                    margin: const EdgeInsets.symmetric(horizontal: 2),
                    decoration: BoxDecoration(
                      color: active ? tokens.accentPrimary : Colors.transparent,
                      borderRadius: tokens.radiusPill,
                    ),
                    child: Icon(
                      _icons[i],
                      size: 19,
                      color: active ? tokens.accentFg : tokens.ctaSolidFg.withValues(alpha: 0.72),
                    ),
                  ),
                );
              }),
              const SizedBox(width: 6),
              GestureDetector(
                onTap: () => setState(() => _menuOpen = !_menuOpen),
                child: AnimatedRotation(
                  duration: const Duration(milliseconds: 220),
                  turns: _menuOpen ? 0.375 : 0.0,
                  child: Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: tokens.ctaSolidFg.withValues(alpha: 0.16),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.add_rounded, color: tokens.ctaSolidFg, size: 20),
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
