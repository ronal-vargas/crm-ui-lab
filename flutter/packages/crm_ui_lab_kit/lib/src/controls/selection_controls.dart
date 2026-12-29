import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// #08 · Interruptor personalizado sincronizado con los tokens del skin.
class CrmSwitchTile extends StatefulWidget {
  const CrmSwitchTile({
    super.key,
    this.title = 'Alertas de SLA en vivo',
    this.subtitle = 'Notificar 2h antes de vencer una tarea crítica',
    this.initialValue = true,
    this.onChanged,
  });

  final String title;
  final String subtitle;
  final bool initialValue;
  final ValueChanged<bool>? onChanged;

  @override
  State<CrmSwitchTile> createState() => _CrmSwitchTileState();
}

class _CrmSwitchTileState extends State<CrmSwitchTile> {
  late bool _value;

  @override
  void initState() {
    super.initState();
    _value = widget.initialValue;
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return InkWell(
      borderRadius: tokens.radiusMd,
      onTap: () {
        setState(() => _value = !_value);
        widget.onChanged?.call(_value);
      },
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(widget.title, style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600, color: tokens.textPrimary)),
                  const SizedBox(height: 2),
                  Text(widget.subtitle, style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
                ],
              ),
            ),
            const SizedBox(width: 12),
            AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              curve: Curves.easeOutCubic,
              width: 44,
              height: 24,
              padding: const EdgeInsets.all(3),
              decoration: BoxDecoration(
                color: _value ? tokens.accentPrimary : tokens.borderControl,
                borderRadius: tokens.radiusPill,
              ),
              alignment: _value ? Alignment.centerRight : Alignment.centerLeft,
              child: Container(
                width: 18,
                height: 18,
                decoration: BoxDecoration(
                  color: _value ? tokens.accentFg : Colors.white,
                  shape: BoxShape.circle,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// #09 · Checkbox tri-estado para selección por lotes de permisos.
class CrmTriStateCheckboxGroup extends StatefulWidget {
  const CrmTriStateCheckboxGroup({super.key});

  @override
  State<CrmTriStateCheckboxGroup> createState() => _CrmTriStateCheckboxGroupState();
}

class _CrmTriStateCheckboxGroupState extends State<CrmTriStateCheckboxGroup> {
  final List<(String, bool)> _items = [
    ('Editar montos de pipeline', true),
    ('Aprobar descuentos > 15%', true),
    ('Exportar contactos CSV', false),
  ];

  bool? get _parentValue {
    final checked = _items.where((e) => e.$2).length;
    if (checked == 0) return false;
    if (checked == _items.length) return true;
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        CheckboxListTile(
          value: _parentValue,
          tristate: true,
          dense: true,
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          activeColor: tokens.accentPrimary,
          title: Text('Permisos de equipo comercial', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
          onChanged: (v) {
            final next = v ?? false;
            setState(() {
              for (var i = 0; i < _items.length; i++) {
                _items[i] = (_items[i].$1, next);
              }
            });
          },
        ),
        const Divider(height: 6),
        ...List.generate(_items.length, (i) {
          return Padding(
            padding: const EdgeInsets.only(left: 14),
            child: CheckboxListTile(
              value: _items[i].$2,
              dense: true,
              contentPadding: EdgeInsets.zero,
              controlAffinity: ListTileControlAffinity.leading,
              activeColor: tokens.accentPrimary,
              title: Text(_items[i].$1, style: TextStyle(fontSize: 12.5, color: tokens.textSecondary)),
              onChanged: (v) => setState(() => _items[i] = (_items[i].$1, v ?? false)),
            ),
          );
        }),
      ],
    );
  }
}

/// #10 · Radio Pills y Control Segmentado deslizante.
class CrmPillsAndSegmented extends StatefulWidget {
  const CrmPillsAndSegmented({super.key});

  @override
  State<CrmPillsAndSegmented> createState() => _CrmPillsAndSegmentedState();
}

class _CrmPillsAndSegmentedState extends State<CrmPillsAndSegmented> {
  int _segIndex = 1;
  String _channel = 'Email';

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    const segs = ['7 días', '30 días', 'Trimestre'];
    const channels = ['Email', 'Llamada', 'WhatsApp'];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        LayoutBuilder(
          builder: (context, constraints) {
            final itemW = (constraints.maxWidth - 8) / segs.length;
            return Container(
              height: 36,
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: tokens.bgElevated,
                borderRadius: tokens.radiusMd,
                border: Border.all(color: tokens.borderSubtle),
              ),
              child: Stack(
                children: [
                  AnimatedPositioned(
                    duration: const Duration(milliseconds: 220),
                    curve: Curves.easeOutCubic,
                    left: _segIndex * itemW,
                    top: 0,
                    bottom: 0,
                    width: itemW,
                    child: Container(
                      decoration: BoxDecoration(
                        color: tokens.bgSurface,
                        borderRadius: tokens.radiusSm,
                        border: Border.all(color: tokens.borderSubtle),
                      ),
                    ),
                  ),
                  Row(
                    children: List.generate(segs.length, (i) {
                      final active = _segIndex == i;
                      return Expanded(
                        child: GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () => setState(() => _segIndex = i),
                          child: Center(
                            child: Text(
                              segs[i],
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                                color: active ? tokens.textPrimary : tokens.textMuted,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                ],
              ),
            );
          },
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: channels.map((ch) {
            final active = _channel == ch;
            return ChoiceChip(
              label: Text(ch),
              selected: active,
              onSelected: (_) => setState(() => _channel = ch),
              selectedColor: tokens.ctaSolidBg,
              backgroundColor: tokens.bgElevated,
              labelStyle: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: active ? tokens.ctaSolidFg : tokens.textSecondary,
              ),
              side: BorderSide(color: active ? tokens.ctaSolidBg : tokens.borderSubtle),
              visualDensity: VisualDensity.compact,
            );
          }).toList(),
        ),
      ],
    );
  }
}

/// #11 · Grupo de Radio clásico en tarjetas de nivel SLA.
class CrmClassicRadioCards extends StatefulWidget {
  const CrmClassicRadioCards({super.key});

  @override
  State<CrmClassicRadioCards> createState() => _CrmClassicRadioCardsState();
}

class _CrmClassicRadioCardsState extends State<CrmClassicRadioCards> {
  String _selected = 'pro';

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    const options = [
      ('std', 'SLA Estándar', 'Respuesta garantizada en 24h hábiles'),
      ('pro', 'SLA Prioritario', 'Atención comercial en menos de 4h'),
      ('ent', 'SLA Enterprise', 'Ejecutivo dedicado 24/7 con WhatsApp'),
    ];
    return Column(
      children: options.map((opt) {
        final active = _selected == opt.$1;
        return Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: InkWell(
            borderRadius: tokens.radiusMd,
            onTap: () => setState(() => _selected = opt.$1),
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 160),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              decoration: BoxDecoration(
                color: active ? tokens.accentSelection : tokens.bgElevated.withValues(alpha: 0.6),
                borderRadius: tokens.radiusMd,
                border: Border.all(color: active ? tokens.accentPrimary : tokens.borderSubtle, width: active ? 1.4 : 1),
              ),
              child: Row(
                children: [
                  Container(
                    width: 18,
                    height: 18,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(color: active ? tokens.accentPrimary : tokens.borderControl, width: 2),
                    ),
                    child: active
                        ? Center(
                            child: Container(
                              width: 8,
                              height: 8,
                              decoration: BoxDecoration(color: tokens.accentPrimary, shape: BoxShape.circle),
                            ),
                          )
                        : null,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(opt.$2, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: tokens.textPrimary)),
                        Text(opt.$3, style: TextStyle(fontSize: 11.5, color: tokens.textMuted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}

/// #12 · Pills de filtrado multi-selección con contador activo.
class CrmMultiFilterPills extends StatefulWidget {
  const CrmMultiFilterPills({super.key});

  @override
  State<CrmMultiFilterPills> createState() => _CrmMultiFilterPillsState();
}

class _CrmMultiFilterPillsState extends State<CrmMultiFilterPills> {
  final Set<String> _selected = {'Negociación', 'Ganado'};
  static const List<String> _stages = ['Prospecto', 'Calificado', 'Propuesta', 'Negociación', 'Ganado'];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: _stages.map((st) {
            final active = _selected.contains(st);
            return FilterChip(
              label: Text(st),
              selected: active,
              showCheckmark: true,
              checkmarkColor: tokens.accentPrimary,
              selectedColor: tokens.accentSelection,
              onSelected: (v) {
                setState(() {
                  if (v) {
                    _selected.add(st);
                  } else {
                    _selected.remove(st);
                  }
                });
              },
              labelStyle: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: active ? tokens.accentPrimary : tokens.textSecondary,
              ),
              side: BorderSide(color: active ? tokens.accentPrimary : tokens.borderSubtle),
              visualDensity: VisualDensity.compact,
            );
          }).toList(),
        ),
        const SizedBox(height: 8),
        Text(
          '${_selected.length} etapas filtradas',
          style: TextStyle(fontSize: 11.5, color: tokens.textMuted),
        ),
      ],
    );
  }
}

/// #13 · Etiquetas dinámicas removibles y creables en línea.
class CrmDynamicChipsInput extends StatefulWidget {
  const CrmDynamicChipsInput({super.key});

  @override
  State<CrmDynamicChipsInput> createState() => _CrmDynamicChipsInputState();
}

class _CrmDynamicChipsInputState extends State<CrmDynamicChipsInput> {
  final List<String> _tags = ['Enterprise', 'Q4 Cierre', 'LATAM'];
  final _ctrl = TextEditingController();

  void _addTag(String raw) {
    final t = raw.trim();
    if (t.isEmpty || _tags.contains(t)) return;
    setState(() {
      _tags.add(t);
      _ctrl.clear();
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: _tags.map((tag) {
            return InputChip(
              label: Text(tag, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textPrimary)),
              backgroundColor: tokens.bgElevated,
              deleteIconColor: tokens.textMuted,
              side: BorderSide(color: tokens.borderSubtle),
              onDeleted: () => setState(() => _tags.remove(tag)),
              visualDensity: VisualDensity.compact,
            );
          }).toList(),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _ctrl,
                onSubmitted: _addTag,
                decoration: const InputDecoration(hintText: 'Nueva etiqueta (ej. Renovación)...'),
              ),
            ),
            const SizedBox(width: 8),
            FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: tokens.ctaSolidBg,
                foregroundColor: tokens.ctaSolidFg,
                shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
              ),
              onPressed: () => _addTag(_ctrl.text),
              child: const Text('Añadir'),
            ),
          ],
        ),
      ],
    );
  }
}
