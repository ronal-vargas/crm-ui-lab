import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

// =============================================================================
// #40 · TapedStickyNotesBoard (Post-its pastel totalmente aislados del skin)
// =============================================================================
class _StickyNoteData {
  _StickyNoteData({
    required this.id,
    required this.eyebrow,
    required this.title,
    required this.body,
    required this.bg,
    required this.angle,
  });

  final String id;
  final String eyebrow;
  final String title;
  final String body;
  final Color bg;
  final double angle;
  bool done = false;
}

/// #40 · Notas Post-it pastel con cinta adhesiva translúcida aisladas del tema oscuro.
class CrmTapedStickyNotesBoard extends StatefulWidget {
  const CrmTapedStickyNotesBoard({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmTapedStickyNotesBoard> createState() => _CrmTapedStickyNotesBoardState();
}

class _CrmTapedStickyNotesBoardState extends State<CrmTapedStickyNotesBoard> {
  final List<_StickyNoteData> _notes = [
    _StickyNoteData(
      id: 'n1',
      eyebrow: 'ESTA SEMANA',
      title: '3 tratos por cerrar',
      body: r'Valor $122.4k — perseguir firmas hoy.',
      bg: const Color(0xFFFFF1A8),
      angle: -0.024,
    ),
    _StickyNoteData(
      id: 'n2',
      eyebrow: 'SIN RESPUESTA',
      title: 'Grace Delaney',
      body: '21 días sin contacto — llamar ahora.',
      bg: const Color(0xFFD6EAFB),
      angle: 0.022,
    ),
    _StickyNoteData(
      id: 'n3',
      eyebrow: 'VENCIDA',
      title: '2 tareas atrasadas',
      body: 'Re-contactar a Julian en Silverleaf.',
      bg: const Color(0xFFF9D8DC),
      angle: -0.018,
    ),
    _StickyNoteData(
      id: 'n4',
      eyebrow: 'CUOTA Q4',
      title: r'$101.6k restantes',
      body: 'Meridian Trust cubre el 100% de la meta.',
      bg: const Color(0xFFDFF4C8),
      angle: 0.026,
    ),
  ];

  final _input = TextEditingController();
  int _colorCursor = 0;
  static const List<Color> _palette = [
    Color(0xFFFFF1A8),
    Color(0xFFD6EAFB),
    Color(0xFFF9D8DC),
    Color(0xFFDFF4C8),
  ];

  void _addNote() {
    final text = _input.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _notes.add(
        _StickyNoteData(
          id: 'n-${DateTime.now().microsecondsSinceEpoch}',
          eyebrow: 'NUEVA NOTA',
          title: text,
          body: 'Recordatorio táctil CRM.',
          bg: _palette[_colorCursor++ % _palette.length],
          angle: (_colorCursor.isEven ? 1 : -1) * 0.022,
        ),
      );
      _input.clear();
    });
    widget.onNotify?.call('Post-it añadido al tablero');
  }

  @override
  void dispose() {
    _input.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: const Color(0xFFE7E1D5),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFCFC6B6)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          LayoutBuilder(
            builder: (context, constraints) {
              final cols = constraints.maxWidth >= 520 ? 4 : 2;
              return GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _notes.length,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: cols,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 14,
                  childAspectRatio: cols == 4 ? 1.1 : 1.08,
                ),
                itemBuilder: (context, i) {
                  final note = _notes[i];
                  return Transform.rotate(
                    angle: note.angle,
                    child: Stack(
                      clipBehavior: Clip.none,
                      children: [
                        InkWell(
                          onTap: () => setState(() => note.done = !note.done),
                          child: Container(
                            width: double.infinity,
                            height: double.infinity,
                            padding: const EdgeInsets.fromLTRB(11, 14, 10, 10),
                            decoration: BoxDecoration(
                              color: note.bg,
                              borderRadius: BorderRadius.circular(3),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withValues(alpha: 0.14),
                                  blurRadius: 8,
                                  offset: const Offset(0, 4),
                                ),
                              ],
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Expanded(
                                      child: Text(
                                        note.eyebrow,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(color: Color(0xFF5D5343), fontSize: 9.5, fontWeight: FontWeight.w800, letterSpacing: 0.6),
                                      ),
                                    ),
                                    GestureDetector(
                                      onTap: () => setState(() => _notes.removeAt(i)),
                                      child: const Icon(Icons.close_rounded, size: 13, color: Color(0xFF6B6050)),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 5),
                                Text(
                                  note.title,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: const Color(0xFF1F1B16),
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w800,
                                    fontStyle: FontStyle.italic,
                                    decoration: note.done ? TextDecoration.lineThrough : null,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Expanded(
                                  child: Text(
                                    note.body,
                                    maxLines: 3,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      color: const Color(0xFF423A30),
                                      fontSize: 11,
                                      decoration: note.done ? TextDecoration.lineThrough : null,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                        // Cinta adhesiva translúcida
                        Positioned(
                          top: -7,
                          left: 0,
                          right: 0,
                          child: Center(
                            child: Container(
                              width: 44,
                              height: 14,
                              decoration: BoxDecoration(
                                color: const Color(0xFFFDFCF5).withValues(alpha: 0.68),
                                borderRadius: BorderRadius.circular(2),
                                border: Border.all(color: Colors.black.withValues(alpha: 0.08)),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  );
                },
              );
            },
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _input,
                  onSubmitted: (_) => _addNote(),
                  style: const TextStyle(color: Color(0xFF1F1B16), fontSize: 12.5),
                  decoration: InputDecoration(
                    hintText: 'Escribir nuevo Post-it...',
                    hintStyle: const TextStyle(color: Color(0xFF6B6050), fontSize: 12),
                    fillColor: const Color(0xFFFAF6EC),
                    filled: true,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: Color(0xFFCFC6B6)),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(8),
                      borderSide: const BorderSide(color: Color(0xFF8C7A60)),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              FilledButton(
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF2B241C),
                  foregroundColor: const Color(0xFFFFF8E8),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                ),
                onPressed: _addNote,
                child: const Text('+ Nota', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

// =============================================================================
// #41 · PinnedCorkIndexCards (Tablero de corcho + fichas con chincheta 3D)
// =============================================================================
class _CorkCardData {
  _CorkCardData({
    required this.company,
    required this.title,
    required this.amount,
    required this.priority,
    required this.date,
    required this.initials,
    required this.pinColor,
    required this.qualified,
  });

  final String company;
  final String title;
  final int amount;
  final String priority;
  final String date;
  final String initials;
  final Color pinColor;
  bool qualified;
}

/// #41 · Tablero de corcho procedural con fichas rayadas y chinchetas 3D.
class CrmPinnedCorkIndexCards extends StatefulWidget {
  const CrmPinnedCorkIndexCards({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmPinnedCorkIndexCards> createState() => _CrmPinnedCorkIndexCardsState();
}

class _CrmPinnedCorkIndexCardsState extends State<CrmPinnedCorkIndexCards> {
  final List<_CorkCardData> _cards = [
    _CorkCardData(
      company: 'VANTAGE AERO',
      title: 'Hangar scheduling',
      amount: 33000,
      priority: 'Low',
      date: 'Jan 30',
      initials: 'TW',
      pinColor: const Color(0xFF64748B),
      qualified: false,
    ),
    _CorkCardData(
      company: 'VANTAGE AERO',
      title: 'Maintenance tracker',
      amount: 61000,
      priority: 'Medium',
      date: 'Jan 17',
      initials: 'MB',
      pinColor: const Color(0xFF1D4ED8),
      qualified: true,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final leadSum = _cards.where((c) => !c.qualified).fold<int>(0, (s, c) => s + c.amount);
    final qualSum = _cards.where((c) => c.qualified).fold<int>(0, (s, c) => s + c.amount);
    final leadCount = _cards.where((c) => !c.qualified).length;
    final qualCount = _cards.where((c) => c.qualified).length;

    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFF9C7650)),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(13),
        child: CustomPaint(
          painter: _CorkBoardPainter(),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(child: _StageHeader(title: 'Lead', count: leadCount, total: '\$${(leadSum / 1000).toStringAsFixed(1)}k', odds: '10% odds', color: const Color(0xFF475569))),
                    const SizedBox(width: 10),
                    Expanded(child: _StageHeader(title: 'Qualified', count: qualCount, total: '\$${(qualSum / 1000).toStringAsFixed(1)}k', odds: '30% odds', color: const Color(0xFF1D4ED8))),
                  ],
                ),
                const SizedBox(height: 16),
                LayoutBuilder(
                  builder: (context, constraints) {
                    final cols = constraints.maxWidth >= 340 ? 2 : 1;
                    return GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _cards.length,
                      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                        crossAxisCount: cols,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 16,
                        childAspectRatio: 1.08,
                      ),
                      itemBuilder: (context, i) {
                        final card = _cards[i];
                        return Stack(
                          clipBehavior: Clip.none,
                          children: [
                            Container(
                              padding: const EdgeInsets.fromLTRB(12, 16, 12, 10),
                              decoration: BoxDecoration(
                                color: const Color(0xFFFDFBF4),
                                borderRadius: BorderRadius.circular(4),
                                border: Border.all(color: const Color(0xFFE3DAC9)),
                                boxShadow: [
                                  BoxShadow(color: Colors.black.withValues(alpha: 0.22), blurRadius: 8, offset: const Offset(0, 4)),
                                ],
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Expanded(
                                        child: Text(
                                          card.company,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(color: Color(0xFF7B6F5F), fontSize: 9.5, fontWeight: FontWeight.w800, letterSpacing: 0.6),
                                        ),
                                      ),
                                      GestureDetector(
                                        onTap: () {
                                          setState(() => card.qualified = !card.qualified);
                                          widget.onNotify?.call('${card.title} movido a ${card.qualified ? 'Qualified' : 'Lead'}');
                                        },
                                        child: const Icon(Icons.swap_horiz_rounded, size: 17, color: Color(0xFF4B4338)),
                                      ),
                                    ],
                                  ),
                                  Container(height: 1, color: const Color(0xFFDF9E9E)),
                                  Text(card.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Color(0xFF2B241D), fontSize: 12.5, fontWeight: FontWeight.w700)),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text('\$${card.amount ~/ 1000}k', style: const TextStyle(color: Color(0xFF1E1A16), fontSize: 17, fontWeight: FontWeight.w800)),
                                      Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                        decoration: BoxDecoration(
                                          color: card.priority == 'Medium' ? const Color(0xFFF6E7C4) : const Color(0xFFE7EAEE),
                                          borderRadius: BorderRadius.circular(4),
                                        ),
                                        child: Text(card.priority, style: TextStyle(color: card.priority == 'Medium' ? const Color(0xFF7A4F01) : const Color(0xFF334155), fontSize: 10, fontWeight: FontWeight.w700)),
                                      ),
                                    ],
                                  ),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(card.date, style: const TextStyle(color: Color(0xFF6B6257), fontSize: 10.5)),
                                      CircleAvatar(
                                        radius: 10,
                                        backgroundColor: const Color(0xFF1E555C),
                                        child: Text(card.initials, style: const TextStyle(color: Colors.white, fontSize: 8.5, fontWeight: FontWeight.w700)),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            // Chincheta 3D esférica
                            Positioned(
                              top: -7,
                              left: 0,
                              right: 0,
                              child: Center(
                                child: Container(
                                  width: 15,
                                  height: 15,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    gradient: RadialGradient(
                                      center: const Alignment(-0.35, -0.35),
                                      colors: [Colors.white.withValues(alpha: 0.9), card.pinColor, Colors.black.withValues(alpha: 0.55)],
                                    ),
                                    boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.32), blurRadius: 4, offset: const Offset(0, 2))],
                                  ),
                                ),
                              ),
                            ),
                          ],
                        );
                      },
                    );
                  },
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _StageHeader extends StatelessWidget {
  const _StageHeader({required this.title, required this.count, required this.total, required this.odds, required this.color});

  final String title;
  final int count;
  final String total;
  final String odds;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(9),
      decoration: BoxDecoration(
        color: const Color(0xFFFAF6EE),
        borderRadius: BorderRadius.circular(5),
        border: Border(left: BorderSide(color: color, width: 3.5)),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.14), blurRadius: 4, offset: const Offset(0, 2))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(title, style: const TextStyle(color: Color(0xFF1E1A16), fontSize: 12.5, fontWeight: FontWeight.w800)),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                decoration: BoxDecoration(color: const Color(0xFFEBE4D6), borderRadius: BorderRadius.circular(4)),
                child: Text('$count', style: const TextStyle(color: Color(0xFF2B241C), fontSize: 10.5, fontWeight: FontWeight.w700)),
              ),
            ],
          ),
          const SizedBox(height: 3),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: Text(total, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Color(0xFF2B241C), fontSize: 11, fontWeight: FontWeight.w700)),
              ),
              const SizedBox(width: 4),
              Flexible(
                child: Text(odds, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.right, style: const TextStyle(color: Color(0xFF6B6257), fontSize: 9.5)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _CorkBoardPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = const Color(0xFFC59B6D));
    final rand = math.Random(42);
    final speckLight = Paint()..color = const Color(0xFFD9B487).withValues(alpha: 0.55);
    final speckDark = Paint()..color = const Color(0xFF9E7548).withValues(alpha: 0.45);
    for (var i = 0; i < 420; i++) {
      final p = Offset(rand.nextDouble() * size.width, rand.nextDouble() * size.height);
      canvas.drawCircle(p, rand.nextDouble() * 1.6 + 0.5, i.isEven ? speckLight : speckDark);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

// =============================================================================
// #42 · LegalPadTaskSheet (Block Legal Amarillo aislado del tema oscuro)
// =============================================================================
class _PadTask {
  _PadTask(this.group, this.title, this.priority, this.initials);
  final String group;
  final String title;
  final String priority;
  final String initials;
  bool done = false;
}

/// #42 · Block legal amarillo clásico con doble margen rojo, renglones azules y tachado rojo.
class CrmLegalPadTaskSheet extends StatefulWidget {
  const CrmLegalPadTaskSheet({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmLegalPadTaskSheet> createState() => _CrmLegalPadTaskSheetState();
}

class _CrmLegalPadTaskSheetState extends State<CrmLegalPadTaskSheet> {
  final _ctrl = TextEditingController();
  final List<_PadTask> _tasks = [
    _PadTask('Overdue', 'Re-engage Julian at Silverleaf', 'High', 'HC'),
    _PadTask('Today', 'Send redlined MSA back to Olivia', 'High', 'PR'),
    _PadTask('Today', 'Call Caleb about final sign-off', 'High', 'MB'),
    _PadTask('Tomorrow', 'Security questionnaire for Bright', 'Medium', 'HC'),
  ];

  void _addTask() {
    final t = _ctrl.text.trim();
    if (t.isEmpty) return;
    setState(() {
      _tasks.insert(0, _PadTask('Today', t, 'Medium', 'RV'));
      _ctrl.clear();
    });
    widget.onNotify?.call('Tarea anotada en el Block Legal');
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xFFFBF2AE),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: const Color(0xFFD6C775)),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.14), blurRadius: 10, offset: const Offset(0, 4))],
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Encabezado de cuero cosido
          Container(
            height: 28,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: const BoxDecoration(
              color: Color(0xFF3B2618),
              border: Border(bottom: BorderSide(color: Color(0xFF6B4A31), width: 2)),
            ),
            child: const Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('LEGAL PAD · TAREAS CRM', style: TextStyle(color: Color(0xFFF2E2C4), fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 1.2)),
                Icon(Icons.edit_note_rounded, color: Color(0xFFE5CFA6), size: 16),
              ],
            ),
          ),
          Stack(
            children: [
              // Doble margen vertical rojo
              Positioned(
                top: 0,
                bottom: 0,
                left: 38,
                child: Container(width: 1, color: const Color(0xFFC96B6B)),
              ),
              Positioned(
                top: 0,
                bottom: 0,
                left: 42,
                child: Container(width: 1, color: const Color(0xFFC96B6B)),
              ),
              Column(
                children: [
                  Container(
                    padding: const EdgeInsets.fromLTRB(48, 4, 8, 4),
                    decoration: const BoxDecoration(
                      border: Border(bottom: BorderSide(color: Color(0xFFB5C7CE), width: 1)),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _ctrl,
                            onSubmitted: (_) => _addTask(),
                            style: const TextStyle(color: Color(0xFF28241C), fontSize: 12.5, fontStyle: FontStyle.italic),
                            decoration: const InputDecoration(
                              hintText: 'Anota una tarea y pulsa Enter...',
                              hintStyle: TextStyle(color: Color(0xFF7B7352), fontSize: 12, fontStyle: FontStyle.italic),
                              filled: false,
                              border: InputBorder.none,
                              enabledBorder: InputBorder.none,
                              focusedBorder: InputBorder.none,
                              contentPadding: EdgeInsets.symmetric(vertical: 6),
                            ),
                          ),
                        ),
                        IconButton(
                          visualDensity: VisualDensity.compact,
                          onPressed: _addTask,
                          icon: const Icon(Icons.add_rounded, color: Color(0xFF8E2B20), size: 19),
                        ),
                      ],
                    ),
                  ),
                  for (final task in _tasks)
                    InkWell(
                      onTap: () => setState(() => task.done = !task.done),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                        decoration: const BoxDecoration(
                          border: Border(bottom: BorderSide(color: Color(0xFFB5C7CE), width: 1)),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 18,
                              height: 18,
                              decoration: BoxDecoration(
                                border: Border.all(color: task.done ? const Color(0xFFA62D24) : const Color(0xFF8D7F53)),
                                borderRadius: BorderRadius.circular(3),
                                color: task.done ? const Color(0xFFA62D24).withValues(alpha: 0.14) : Colors.transparent,
                              ),
                              child: task.done ? const Icon(Icons.check_rounded, size: 13, color: Color(0xFFA62D24)) : null,
                            ),
                            const SizedBox(width: 22),
                            Expanded(
                              child: Text(
                                task.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  color: task.done ? const Color(0xFF7C735B) : const Color(0xFF262119),
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w600,
                                  fontStyle: FontStyle.italic,
                                  decoration: task.done ? TextDecoration.lineThrough : null,
                                  decorationColor: const Color(0xFFB4332A),
                                  decorationThickness: 2,
                                ),
                              ),
                            ),
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                              decoration: BoxDecoration(
                                color: task.priority == 'High' ? const Color(0xFFF7DADA) : const Color(0xFFF1E7C2),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                task.priority,
                                style: TextStyle(
                                  color: task.priority == 'High' ? const Color(0xFF9C221A) : const Color(0xFF754F00),
                                  fontSize: 9.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}

// =============================================================================
// #43 · CrmSchedulePlanner (Meses, Días, Horas 08:00–20:00, Citas & Recordatorios)
// =============================================================================
enum CrmEventType { cita, recordatorio, llamada, cierre }

class CrmScheduleEvent {
  CrmScheduleEvent({
    required this.id,
    required this.date,
    required this.hour,
    required this.title,
    required this.type,
    required this.account,
  });

  final String id;
  final DateTime date;
  final int hour;
  final String title;
  final CrmEventType type;
  final String account;
}

/// #43 · Planificador CRM completo: 12 meses, calendario 7×6, tira de 7 días y horas 08:00–20:00.
class CrmSchedulePlanner extends StatefulWidget {
  const CrmSchedulePlanner({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmSchedulePlanner> createState() => _CrmSchedulePlannerState();
}

class _CrmSchedulePlannerState extends State<CrmSchedulePlanner> {
  static const List<String> _monthsShort = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  static const List<String> _weekdays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  int _viewMode = 0; // 0 = Día·Horas, 1 = Mes
  late int _year;
  late int _month;
  late int _day;
  CrmEventType? _filterType;
  late final List<CrmScheduleEvent> _events;

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _year = now.year;
    _month = now.month;
    _day = now.day;
    _events = [
      CrmScheduleEvent(id: 'e1', date: DateTime(now.year, now.month, now.day), hour: 9, title: 'Discovery call · Grace Delaney', type: CrmEventType.llamada, account: 'Silverleaf'),
      CrmScheduleEvent(id: 'e2', date: DateTime(now.year, now.month, now.day), hour: 11, title: 'Demo técnica · Vantage Aero', type: CrmEventType.cita, account: 'Vantage Aero'),
      CrmScheduleEvent(id: 'e3', date: DateTime(now.year, now.month, now.day), hour: 15, title: 'Enviar SLA revisado', type: CrmEventType.recordatorio, account: 'Grupo Andino'),
      CrmScheduleEvent(id: 'e4', date: DateTime(now.year, now.month, now.day), hour: 17, title: 'Firma contrato Q4', type: CrmEventType.cierre, account: 'Meridian Trust'),
    ];
  }

  DateTime get _selectedDate => DateTime(_year, _month, _day.clamp(1, DateUtils.getDaysInMonth(_year, _month)));

  String _typeLabel(CrmEventType t) => switch (t) {
        CrmEventType.cita => 'Cita',
        CrmEventType.recordatorio => 'Recordatorio',
        CrmEventType.llamada => 'Llamada',
        CrmEventType.cierre => 'Cierre',
      };

  (Color, Color) _typeColors(CrmTokens tokens, CrmEventType t) => switch (t) {
        CrmEventType.cita => (tokens.statusInfoFg, tokens.statusInfoBg),
        CrmEventType.recordatorio => (tokens.statusWarnFg, tokens.statusWarnBg),
        CrmEventType.llamada => (tokens.accentPrimary, tokens.accentSelection),
        CrmEventType.cierre => (tokens.statusOkFg, tokens.statusOkBg),
      };

  void _openEventComposer({int prefillHour = 10}) {
    final tokens = CrmTokens.of(context);
    final titleCtrl = TextEditingController();
    final accCtrl = TextEditingController(text: 'Grupo Andino');
    var selectedType = CrmEventType.cita;
    var selectedHour = prefillHour;

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: tokens.bgSurface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(tokens.radiusBase + 8)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setLocal) => Padding(
          padding: EdgeInsets.fromLTRB(18, 16, 18, MediaQuery.viewInsetsOf(ctx).bottom + 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('Agendar · $_day ${_monthsShort[_month - 1]} $_year', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 10),
              TextField(controller: titleCtrl, decoration: const InputDecoration(hintText: 'Título (ej. Revisión de contrato)')),
              const SizedBox(height: 8),
              TextField(controller: accCtrl, decoration: const InputDecoration(hintText: 'Cuenta / Cliente')),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                children: CrmEventType.values.map((t) {
                  final active = selectedType == t;
                  return ChoiceChip(
                    label: Text(_typeLabel(t), style: const TextStyle(fontSize: 11.5)),
                    selected: active,
                    onSelected: (_) => setLocal(() => selectedType = t),
                    visualDensity: VisualDensity.compact,
                  );
                }).toList(),
              ),
              const SizedBox(height: 8),
              DropdownButtonFormField<int>(
                initialValue: selectedHour,
                decoration: const InputDecoration(labelText: 'Hora'),
                items: List.generate(13, (i) => 8 + i)
                    .map((h) => DropdownMenuItem(value: h, child: Text('${h.toString().padLeft(2, '0')}:00')))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setLocal(() => selectedHour = v);
                },
              ),
              const SizedBox(height: 12),
              FilledButton(
                style: FilledButton.styleFrom(backgroundColor: tokens.ctaSolidBg, foregroundColor: tokens.ctaSolidFg),
                onPressed: () {
                  final title = titleCtrl.text.trim();
                  if (title.isEmpty) return;
                  setState(() {
                    _events.add(
                      CrmScheduleEvent(
                        id: 'ev-${DateTime.now().microsecondsSinceEpoch}',
                        date: _selectedDate,
                        hour: selectedHour,
                        title: title,
                        type: selectedType,
                        account: accCtrl.text.trim().isEmpty ? 'General' : accCtrl.text.trim(),
                      ),
                    );
                  });
                  Navigator.pop(ctx);
                  widget.onNotify?.call('${_typeLabel(selectedType)} agendada a las ${selectedHour.toString().padLeft(2, '0')}:00');
                },
                child: const Text('Guardar en Agenda'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<CrmScheduleEvent> _eventsOn(DateTime d) {
    return _events.where((e) {
      final sameDay = e.date.year == d.year && e.date.month == d.month && e.date.day == d.day;
      final matchType = _filterType == null || e.type == _filterType;
      return sameDay && matchType;
    }).toList();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final daysInMonth = DateUtils.getDaysInMonth(_year, _month);
    if (_day > daysInMonth) _day = daysInMonth;
    final dayEvents = _eventsOn(_selectedDate);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Encabezado Año + Switch vista
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('${_monthsShort[_month - 1]} $_year', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: tokens.textPrimary)),
            Row(
              children: [
                ChoiceChip(
                  label: const Text('Día·Horas', style: TextStyle(fontSize: 11)),
                  selected: _viewMode == 0,
                  onSelected: (_) => setState(() => _viewMode = 0),
                  visualDensity: VisualDensity.compact,
                ),
                const SizedBox(width: 4),
                ChoiceChip(
                  label: const Text('Mes', style: TextStyle(fontSize: 11)),
                  selected: _viewMode == 1,
                  onSelected: (_) => setState(() => _viewMode = 1),
                  visualDensity: VisualDensity.compact,
                ),
              ],
            ),
          ],
        ),
        const SizedBox(height: 8),
        // Tira de 12 meses
        SizedBox(
          height: 32,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: _monthsShort.length,
            separatorBuilder: (_, __) => const SizedBox(width: 6),
            itemBuilder: (context, i) {
              final active = _month == i + 1;
              return ChoiceChip(
                label: Text(_monthsShort[i], style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600)),
                selected: active,
                selectedColor: tokens.accentSelection,
                labelStyle: TextStyle(color: active ? tokens.accentPrimary : tokens.textSecondary),
                side: BorderSide(color: active ? tokens.accentPrimary : tokens.borderSubtle),
                visualDensity: VisualDensity.compact,
                onSelected: (_) => setState(() {
                  _month = i + 1;
                  _day = math.min(_day, DateUtils.getDaysInMonth(_year, _month));
                }),
              );
            },
          ),
        ),
        const SizedBox(height: 8),
        // Filtros por tipo
        Wrap(
          spacing: 6,
          runSpacing: 4,
          children: [
            ChoiceChip(
              label: const Text('Todos', style: TextStyle(fontSize: 11)),
              selected: _filterType == null,
              onSelected: (_) => setState(() => _filterType = null),
              visualDensity: VisualDensity.compact,
            ),
            ...CrmEventType.values.map((t) {
              return ChoiceChip(
                label: Text(_typeLabel(t), style: const TextStyle(fontSize: 11)),
                selected: _filterType == t,
                onSelected: (_) => setState(() => _filterType = t),
                visualDensity: VisualDensity.compact,
              );
            }),
          ],
        ),
        const SizedBox(height: 10),
        if (_viewMode == 1) _buildMonthGrid(tokens, daysInMonth) else _buildDayTimeline(tokens, dayEvents),
        const SizedBox(height: 10),
        FilledButton.icon(
          style: FilledButton.styleFrom(
            backgroundColor: tokens.ctaSolidBg,
            foregroundColor: tokens.ctaSolidFg,
            shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
          ),
          onPressed: () => _openEventComposer(prefillHour: 12),
          icon: const Icon(Icons.add_alarm_rounded, size: 17),
          label: const Text('Agendar cita o recordatorio'),
        ),
      ],
    );
  }

  Widget _buildMonthGrid(CrmTokens tokens, int daysInMonth) {
    final firstWeekday = DateTime(_year, _month, 1).weekday; // 1=Mon
    final leadingEmpty = firstWeekday - 1;
    final cells = leadingEmpty + daysInMonth;
    final totalCells = ((cells + 6) ~/ 7) * 7;

    return Column(
      children: [
        Row(
          children: _weekdays
              .map((w) => Expanded(child: Center(child: Text(w, style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: tokens.textMuted)))))
              .toList(),
        ),
        const SizedBox(height: 6),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: totalCells,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 7, crossAxisSpacing: 4, mainAxisSpacing: 4),
          itemBuilder: (context, idx) {
            final dayNum = idx - leadingEmpty + 1;
            if (dayNum < 1 || dayNum > daysInMonth) return const SizedBox.shrink();
            final d = DateTime(_year, _month, dayNum);
            final active = dayNum == _day;
            final hasEvents = _eventsOn(d).isNotEmpty;
            return InkWell(
              borderRadius: tokens.radiusSm,
              onTap: () => setState(() {
                _day = dayNum;
                _viewMode = 0;
              }),
              child: Container(
                decoration: BoxDecoration(
                  color: active ? tokens.accentPrimary : tokens.bgElevated.withValues(alpha: 0.55),
                  borderRadius: tokens.radiusSm,
                  border: Border.all(color: active ? tokens.accentPrimary : tokens.borderSubtle),
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      '$dayNum',
                      style: tokens.tabularStyle(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w700,
                        color: active ? tokens.accentFg : tokens.textPrimary,
                      ),
                    ),
                    if (hasEvents)
                      Container(
                        width: 4,
                        height: 4,
                        margin: const EdgeInsets.only(top: 2),
                        decoration: BoxDecoration(
                          color: active ? tokens.accentFg : tokens.accentPrimary,
                          shape: BoxShape.circle,
                        ),
                      ),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }

  Widget _buildDayTimeline(CrmTokens tokens, List<CrmScheduleEvent> dayEvents) {
    final daysInMonth = DateUtils.getDaysInMonth(_year, _month);
    final startDay = (_day - 3).clamp(1, math.max(1, daysInMonth - 6)).toInt();
    final stripDays = List.generate(math.min(7, daysInMonth), (i) => startDay + i);

    return Column(
      children: [
        // Tira de 7 días
        Row(
          children: stripDays.map((d) {
            final active = d == _day;
            final wd = _weekdays[DateTime(_year, _month, d).weekday - 1];
            return Expanded(
              child: GestureDetector(
                onTap: () => setState(() => _day = d),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 160),
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  decoration: BoxDecoration(
                    color: active ? tokens.ctaSolidBg : tokens.bgElevated.withValues(alpha: 0.6),
                    borderRadius: tokens.radiusMd,
                    border: Border.all(color: active ? tokens.ctaSolidBg : tokens.borderSubtle),
                  ),
                  child: Column(
                    children: [
                      Text(wd, style: TextStyle(fontSize: 10, color: active ? tokens.ctaSolidFg.withValues(alpha: 0.78) : tokens.textMuted)),
                      const SizedBox(height: 2),
                      Text('$d', style: tokens.tabularStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: active ? tokens.ctaSolidFg : tokens.textPrimary)),
                    ],
                  ),
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 10),
        // Franja horaria 08:00–20:00
        Container(
          constraints: const BoxConstraints(maxHeight: 280),
          decoration: BoxDecoration(
            color: tokens.bgElevated.withValues(alpha: 0.35),
            borderRadius: tokens.radiusMd,
            border: Border.all(color: tokens.borderSubtle),
          ),
          child: ListView.builder(
            shrinkWrap: true,
            itemCount: 13,
            itemBuilder: (context, idx) {
              final hour = 8 + idx;
              final slots = dayEvents.where((e) => e.hour == hour).toList();
              return InkWell(
                onTap: () => _openEventComposer(prefillHour: hour),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(border: Border(bottom: BorderSide(color: tokens.borderSubtle.withValues(alpha: 0.7)))),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SizedBox(
                        width: 44,
                        child: Text(
                          '${hour.toString().padLeft(2, '0')}:00',
                          style: tokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w600, color: tokens.textMuted),
                        ),
                      ),
                      Expanded(
                        child: slots.isEmpty
                            ? Padding(
                                padding: const EdgeInsets.symmetric(vertical: 2),
                                child: Text('+ Disponible', style: TextStyle(fontSize: 10.5, color: tokens.textMuted.withValues(alpha: 0.55))),
                              )
                            : Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: slots.map((ev) {
                                  final colors = _typeColors(tokens, ev.type);
                                  return Container(
                                    margin: const EdgeInsets.only(bottom: 4),
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 5),
                                    decoration: BoxDecoration(
                                      color: colors.$2,
                                      borderRadius: tokens.radiusSm,
                                      border: Border(left: BorderSide(color: colors.$1, width: 3)),
                                    ),
                                    child: Text(
                                      '${_typeLabel(ev.type)} · ${ev.title}',
                                      style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: colors.$1),
                                    ),
                                  );
                                }).toList(),
                              ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
