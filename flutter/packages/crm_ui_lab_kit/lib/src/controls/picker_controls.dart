import 'dart:async';
import 'package:flutter/material.dart';
import '../tokens/crm_contrast.dart';
import '../tokens/crm_tokens.dart';

/// #14 · Dropdown select adaptable para responsable y prioridad CRM.
class CrmDropdownSelect extends StatefulWidget {
  const CrmDropdownSelect({super.key});

  @override
  State<CrmDropdownSelect> createState() => _CrmDropdownSelectState();
}

class _CrmDropdownSelectState extends State<CrmDropdownSelect> {
  String _owner = 'Ronal Vargas';
  static const List<String> _owners = ['Ronal Vargas', 'Elena Rivas', 'Carlos Mena', 'Ana Beltrán'];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Ejecutivo responsable', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
        const SizedBox(height: 6),
        DropdownButtonFormField<String>(
          initialValue: _owner,
          isExpanded: true,
          dropdownColor: tokens.bgSurface,
          style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w500, color: tokens.textPrimary),
          items: _owners
              .map((o) => DropdownMenuItem(value: o, child: Text(o)))
              .toList(),
          onChanged: (v) {
            if (v != null) setState(() => _owner = v);
          },
        ),
      ],
    );
  }
}

/// #15 · Listbox multi-selección agrupado (`Ventas` / `Operaciones`).
class CrmGroupedListbox extends StatefulWidget {
  const CrmGroupedListbox({super.key});

  @override
  State<CrmGroupedListbox> createState() => _CrmGroupedListboxState();
}

class _CrmGroupedListboxState extends State<CrmGroupedListbox> {
  final Set<String> _picked = {'Andes Corp', 'Logística Sur'};
  static const Map<String, List<String>> _groups = {
    'Ventas': ['Andes Corp', 'Solaris Tech', 'Vega Retail'],
    'Operaciones': ['Logística Sur', 'Clínica Aurora'],
  };

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Container(
      decoration: BoxDecoration(
        color: tokens.bgElevated.withValues(alpha: 0.55),
        borderRadius: tokens.radiusMd,
        border: Border.all(color: tokens.borderSubtle),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final entry in _groups.entries) ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 8, 12, 2),
              child: Text(
                entry.key.toUpperCase(),
                style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, letterSpacing: 0.6, color: tokens.textMuted),
              ),
            ),
            for (final item in entry.value)
              InkWell(
                onTap: () => setState(() {
                  if (!_picked.add(item)) _picked.remove(item);
                }),
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                  child: Row(
                    children: [
                      Icon(
                        _picked.contains(item) ? Icons.check_box_rounded : Icons.check_box_outline_blank_rounded,
                        size: 18,
                        color: _picked.contains(item) ? tokens.accentPrimary : tokens.borderControl,
                      ),
                      const SizedBox(width: 8),
                      Expanded(child: Text(item, style: TextStyle(fontSize: 13, color: tokens.textPrimary))),
                    ],
                  ),
                ),
              ),
          ],
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 4, 12, 8),
            child: Text('${_picked.length} cuentas seleccionadas', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
          ),
        ],
      ),
    );
  }
}

/// #16 · Combobox buscable con opción dinámica `+ Crear "<texto>"`.
class CrmCreatableCombobox extends StatefulWidget {
  const CrmCreatableCombobox({super.key});

  @override
  State<CrmCreatableCombobox> createState() => _CrmCreatableComboboxState();
}

class _CrmCreatableComboboxState extends State<CrmCreatableCombobox> {
  final _ctrl = TextEditingController();
  final List<String> _items = ['Banco Meridiano', 'Grupo Andino', 'Juniper & Vale', 'Redwood Labs'];
  String _selected = 'Grupo Andino';

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final q = _ctrl.text.trim();
    final filtered = q.isEmpty
        ? _items
        : _items.where((i) => i.toLowerCase().contains(q.toLowerCase())).toList();
    final canCreate = q.isNotEmpty && !_items.any((i) => i.toLowerCase() == q.toLowerCase());

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _ctrl,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            prefixIcon: const Icon(Icons.business_outlined, size: 18),
            hintText: 'Buscar o crear cuenta...',
            suffixIcon: _ctrl.text.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.close_rounded, size: 16),
                    onPressed: () => setState(() => _ctrl.clear()),
                  )
                : null,
          ),
        ),
        const SizedBox(height: 6),
        Container(
          constraints: const BoxConstraints(maxHeight: 140),
          decoration: BoxDecoration(
            color: tokens.bgElevated.withValues(alpha: 0.55),
            borderRadius: tokens.radiusMd,
            border: Border.all(color: tokens.borderSubtle),
          ),
          child: ListView(
            shrinkWrap: true,
            padding: EdgeInsets.zero,
            children: [
              for (final item in filtered)
                ListTile(
                  dense: true,
                  title: Text(item, style: TextStyle(fontSize: 12.5, fontWeight: item == _selected ? FontWeight.w700 : FontWeight.w500)),
                  trailing: item == _selected ? Icon(Icons.check_rounded, size: 16, color: tokens.accentPrimary) : null,
                  onTap: () => setState(() => _selected = item),
                ),
              if (canCreate)
                ListTile(
                  dense: true,
                  leading: Icon(Icons.add_circle_outline_rounded, size: 17, color: tokens.accentPrimary),
                  title: Text('Crear "$q"', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: tokens.accentPrimary)),
                  onTap: () => setState(() {
                    _items.insert(0, q);
                    _selected = q;
                    _ctrl.clear();
                  }),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

/// #17 · Selector rápido de fecha y hora CRM con atajos.
class CrmQuickDateTimePicker extends StatefulWidget {
  const CrmQuickDateTimePicker({super.key});

  @override
  State<CrmQuickDateTimePicker> createState() => _CrmQuickDateTimePickerState();
}

class _CrmQuickDateTimePickerState extends State<CrmQuickDateTimePicker> {
  DateTime _date = DateTime.now();
  String _hour = '10:30';
  static const List<String> _hours = ['09:00', '10:30', '14:00', '16:30'];

  String _fmt(DateTime d) => '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final now = DateTime.now();
    final presets = [
      ('Hoy', now),
      ('Mañana', now.add(const Duration(days: 1))),
      ('+7 días', now.add(const Duration(days: 7))),
      ('Fin Q4', DateTime(now.year, 12, 31)),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: presets.map((p) {
            final active = _date.year == p.$2.year && _date.month == p.$2.month && _date.day == p.$2.day;
            return ChoiceChip(
              label: Text(p.$1),
              selected: active,
              onSelected: (_) => setState(() => _date = p.$2),
              selectedColor: tokens.accentSelection,
              labelStyle: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: active ? tokens.accentPrimary : tokens.textSecondary),
              side: BorderSide(color: active ? tokens.accentPrimary : tokens.borderSubtle),
              visualDensity: VisualDensity.compact,
            );
          }).toList(),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: _hours.map((h) {
            final active = _hour == h;
            return ChoiceChip(
              label: Text(h),
              selected: active,
              onSelected: (_) => setState(() => _hour = h),
              selectedColor: tokens.ctaSolidBg,
              labelStyle: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: active ? tokens.ctaSolidFg : tokens.textSecondary),
              side: BorderSide(color: active ? tokens.ctaSolidBg : tokens.borderSubtle),
              visualDensity: VisualDensity.compact,
            );
          }).toList(),
        ),
        const SizedBox(height: 8),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Programado: ${_fmt(_date)} · $_hour', style: tokens.tabularStyle(fontSize: 12.5, color: tokens.textPrimary)),
            TextButton.icon(
              style: TextButton.styleFrom(visualDensity: VisualDensity.compact, foregroundColor: tokens.accentPrimary),
              onPressed: () async {
                final picked = await showDatePicker(
                  context: context,
                  initialDate: _date,
                  firstDate: DateTime(2024),
                  lastDate: DateTime(2030),
                );
                if (picked != null) setState(() => _date = picked);
              },
              icon: const Icon(Icons.calendar_month_rounded, size: 16),
              label: const Text('Calendario', style: TextStyle(fontSize: 12)),
            ),
          ],
        ),
      ],
    );
  }
}

/// #18 · Selector Okabe-Ito accesible con auditoría de contraste WCAG en vivo.
class CrmOkabeItoColorPicker extends StatefulWidget {
  const CrmOkabeItoColorPicker({super.key});

  @override
  State<CrmOkabeItoColorPicker> createState() => _CrmOkabeItoColorPickerState();
}

class _CrmOkabeItoColorPickerState extends State<CrmOkabeItoColorPicker> {
  static const List<Color> _palette = [
    Color(0xFF0072B2),
    Color(0xFFE69F00),
    Color(0xFF009E73),
    Color(0xFFD55E00),
    Color(0xFFCC79A7),
    Color(0xFF56B4E9),
    Color(0xFF0F7B6C),
    Color(0xFF536B00),
  ];

  Color _active = _palette[0];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final ratioWhite = CrmContrast.wcagRatio(Colors.white, _active);
    final ratioDark = CrmContrast.wcagRatio(const Color(0xFF0F1011), _active);
    final bestRatio = ratioWhite >= ratioDark ? ratioWhite : ratioDark;
    final bestText = ratioWhite >= ratioDark ? Colors.white : const Color(0xFF0F1011);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: _palette.map((c) {
            final selected = _active.toARGB32() == c.toARGB32();
            return InkWell(
              borderRadius: BorderRadius.circular(999),
              onTap: () => setState(() => _active = c),
              child: Container(
                width: 30,
                height: 30,
                decoration: BoxDecoration(
                  color: c,
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: selected ? tokens.textPrimary : Colors.transparent,
                    width: 2.4,
                  ),
                ),
                child: selected ? Icon(Icons.check_rounded, size: 15, color: bestText) : null,
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 10),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
          decoration: BoxDecoration(
            color: _active,
            borderRadius: tokens.radiusMd,
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(CrmTokens.toHex(_active), style: tokens.tabularStyle(fontSize: 12.5, color: bestText)),
              Text(
                'WCAG ${bestRatio.toStringAsFixed(2)}:1 ${bestRatio >= 4.5 ? 'AA' : 'LG'}',
                style: tokens.tabularStyle(fontSize: 11.5, color: bestText),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

/// #19 · Tarjeta de adjuntos con progreso de carga simulado.
class CrmAttachmentDropCard extends StatefulWidget {
  const CrmAttachmentDropCard({super.key});

  @override
  State<CrmAttachmentDropCard> createState() => _CrmAttachmentDropCardState();
}

class _CrmAttachmentDropCardState extends State<CrmAttachmentDropCard> {
  final List<(String, String, double)> _files = [
    ('Propuesta_Andes_Q4.pdf', '1.4 MB', 1.0),
  ];
  int _counter = 2;

  void _attachMockFile() {
    final name = 'Anexo_SLA_0${_counter++}.pdf';
    setState(() => _files.add((name, '680 KB', 0.15)));
    Timer.periodic(const Duration(milliseconds: 180), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      final idx = _files.indexWhere((f) => f.$1 == name);
      if (idx == -1) {
        timer.cancel();
        return;
      }
      final next = (_files[idx].$3 + 0.25).clamp(0.0, 1.0);
      setState(() => _files[idx] = (_files[idx].$1, _files[idx].$2, next));
      if (next >= 1.0) timer.cancel();
    });
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        InkWell(
          onTap: _attachMockFile,
          borderRadius: tokens.radiusMd,
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
            decoration: BoxDecoration(
              color: tokens.bgElevated.withValues(alpha: 0.65),
              borderRadius: tokens.radiusMd,
              border: Border.all(color: tokens.borderControl, style: BorderStyle.solid),
            ),
            child: Column(
              children: [
                Icon(Icons.cloud_upload_outlined, color: tokens.accentPrimary, size: 22),
                const SizedBox(height: 4),
                Text('Toca para adjuntar PDF, CSV o PNG', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: tokens.textPrimary)),
              ],
            ),
          ),
        ),
        const SizedBox(height: 8),
        for (final f in _files)
          Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: tokens.bgSurface,
                borderRadius: tokens.radiusSm,
                border: Border.all(color: tokens.borderSubtle),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(Icons.description_outlined, size: 16, color: tokens.accentPrimary),
                      const SizedBox(width: 6),
                      Expanded(child: Text(f.$1, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textPrimary))),
                      Text(f.$2, style: TextStyle(fontSize: 11, color: tokens.textMuted)),
                      IconButton(
                        visualDensity: VisualDensity.compact,
                        padding: EdgeInsets.zero,
                        constraints: const BoxConstraints(minWidth: 26, minHeight: 26),
                        icon: Icon(Icons.close_rounded, size: 15, color: tokens.textMuted),
                        onPressed: () => setState(() => _files.removeWhere((e) => e.$1 == f.$1)),
                      ),
                    ],
                  ),
                  if (f.$3 < 1.0) ...[
                    const SizedBox(height: 4),
                    LinearProgressIndicator(value: f.$3, minHeight: 4, borderRadius: tokens.radiusPill),
                  ],
                ],
              ),
            ),
          ),
      ],
    );
  }
}
