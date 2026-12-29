import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// #20 · Jerarquía de botones, barra de tooltips y Split Button CRM.
class CrmButtonHierarchyShowcase extends StatelessWidget {
  const CrmButtonHierarchyShowcase({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        FilledButton(
          style: FilledButton.styleFrom(
            backgroundColor: tokens.ctaSolidBg,
            foregroundColor: tokens.ctaSolidFg,
            shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
          ),
          onPressed: () => onNotify?.call('Acción primaria ejecutada'),
          child: const Text('Primario'),
        ),
        OutlinedButton(
          style: OutlinedButton.styleFrom(
            foregroundColor: tokens.textPrimary,
            side: BorderSide(color: tokens.borderControl),
            shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
          ),
          onPressed: () => onNotify?.call('Acción secundaria'),
          child: const Text('Outline'),
        ),
        TextButton(
          style: TextButton.styleFrom(foregroundColor: tokens.accentPrimary),
          onPressed: () => onNotify?.call('Acción fantasma'),
          child: const Text('Ghost'),
        ),
        Tooltip(
          message: 'Exportar CSV',
          child: IconButton.outlined(
            style: IconButton.styleFrom(side: BorderSide(color: tokens.borderSubtle)),
            onPressed: () => onNotify?.call('Exportando CSV...'),
            icon: Icon(Icons.download_rounded, size: 18, color: tokens.textPrimary),
          ),
        ),
        PopupMenuButton<String>(
          onSelected: (v) => onNotify?.call('Split: $v'),
          itemBuilder: (_) => const [
            PopupMenuItem(value: 'Guardar borrador', child: Text('Guardar borrador')),
            PopupMenuItem(value: 'Enviar y cerrar', child: Text('Enviar y cerrar')),
            PopupMenuItem(value: 'Duplicar', child: Text('Duplicar trato')),
          ],
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            decoration: BoxDecoration(
              color: tokens.accentSelection,
              borderRadius: tokens.radiusMd,
              border: Border.all(color: tokens.accentPrimary.withValues(alpha: 0.45)),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('Opciones', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: tokens.accentPrimary)),
                const SizedBox(width: 4),
                Icon(Icons.keyboard_arrow_down_rounded, size: 16, color: tokens.accentPrimary),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// #21 · Botón asíncrono de ancho estable con transición Idle -> Loading -> OK.
class CrmAsyncActionButton extends StatefulWidget {
  const CrmAsyncActionButton({
    super.key,
    this.label = 'Sincronizar ERP',
    this.onDone,
  });

  final String label;
  final VoidCallback? onDone;

  @override
  State<CrmAsyncActionButton> createState() => _CrmAsyncActionButtonState();
}

enum _AsyncState { idle, loading, done }

class _CrmAsyncActionButtonState extends State<CrmAsyncActionButton> {
  _AsyncState _state = _AsyncState.idle;

  Future<void> _trigger() async {
    if (_state != _AsyncState.idle) return;
    setState(() => _state = _AsyncState.loading);
    await Future<void>.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    setState(() => _state = _AsyncState.done);
    widget.onDone?.call();
    await Future<void>.delayed(const Duration(milliseconds: 1400));
    if (!mounted) return;
    setState(() => _state = _AsyncState.idle);
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final bg = _state == _AsyncState.done ? tokens.statusOkBg : tokens.ctaSolidBg;
    final fg = _state == _AsyncState.done ? tokens.statusOkFg : tokens.ctaSolidFg;

    return SizedBox(
      height: 40,
      width: 190,
      child: Material(
        color: bg,
        borderRadius: tokens.radiusMd,
        child: InkWell(
          borderRadius: tokens.radiusMd,
          onTap: _trigger,
          child: Stack(
            alignment: Alignment.center,
            children: [
              Opacity(
                opacity: _state == _AsyncState.idle ? 1 : 0,
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.sync_rounded, size: 17, color: fg),
                    const SizedBox(width: 6),
                    Text(widget.label, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: fg)),
                  ],
                ),
              ),
              if (_state == _AsyncState.loading)
                SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(strokeWidth: 2.2, color: fg),
                ),
              if (_state == _AsyncState.done)
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.check_circle_rounded, size: 17, color: fg),
                    const SizedBox(width: 6),
                    Text('Sincronizado', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: fg)),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// #22 · Progreso lineal, indeterminado y etapas interactivas del Pipeline.
class CrmPipelineProgressCard extends StatefulWidget {
  const CrmPipelineProgressCard({super.key});

  @override
  State<CrmPipelineProgressCard> createState() => _CrmPipelineProgressCardState();
}

class _CrmPipelineProgressCardState extends State<CrmPipelineProgressCard> {
  int _stage = 2;
  static const List<String> _stages = ['Lead', 'Calif.', 'Propuesta', 'Negoc.', 'Cierre'];

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final pct = (_stage + 1) / _stages.length;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Avance de trato', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
            Text('${(pct * 100).round()}%', style: tokens.tabularStyle(fontSize: 12, color: tokens.accentPrimary)),
          ],
        ),
        const SizedBox(height: 6),
        ClipRRect(
          borderRadius: tokens.radiusPill,
          child: LinearProgressIndicator(
            value: pct,
            minHeight: 7,
            backgroundColor: tokens.bgElevated,
            color: tokens.accentPrimary,
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: List.generate(_stages.length, (i) {
            final done = i <= _stage;
            return Expanded(
              child: GestureDetector(
                onTap: () => setState(() => _stage = i),
                child: Column(
                  children: [
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      height: 24,
                      width: 24,
                      decoration: BoxDecoration(
                        color: done ? tokens.accentPrimary : tokens.bgElevated,
                        shape: BoxShape.circle,
                        border: Border.all(color: done ? tokens.accentPrimary : tokens.borderControl),
                      ),
                      child: Center(
                        child: done
                            ? Icon(Icons.check_rounded, size: 13, color: tokens.accentFg)
                            : Text('${i + 1}', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: tokens.textMuted)),
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _stages[i],
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 10, fontWeight: i == _stage ? FontWeight.w700 : FontWeight.w500, color: done ? tokens.textPrimary : tokens.textMuted),
                    ),
                  ],
                ),
              ),
            );
          }),
        ),
      ],
    );
  }
}

/// #23 · Medidor de cuota por umbrales (70%/90%) y alternador de Skeleton.
class CrmQuotaAndSkeletonCard extends StatefulWidget {
  const CrmQuotaAndSkeletonCard({super.key});

  @override
  State<CrmQuotaAndSkeletonCard> createState() => _CrmQuotaAndSkeletonCardState();
}

class _CrmQuotaAndSkeletonCardState extends State<CrmQuotaAndSkeletonCard> with SingleTickerProviderStateMixin {
  double _usage = 0.78;
  bool _skeleton = false;
  late final AnimationController _shimmer;

  @override
  void initState() {
    super.initState();
    _shimmer = AnimationController(vsync: this, duration: const Duration(milliseconds: 1200))..repeat(reverse: true);
  }

  @override
  void dispose() {
    _shimmer.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final Color barColor = _usage >= 0.9
        ? tokens.statusErrFg
        : (_usage >= 0.7 ? tokens.statusWarnFg : tokens.statusOkFg);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Uso de API mensual', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
            TextButton(
              style: TextButton.styleFrom(visualDensity: VisualDensity.compact, foregroundColor: tokens.accentPrimary),
              onPressed: () => setState(() => _skeleton = !_skeleton),
              child: Text(_skeleton ? 'Ver datos' : 'Ver skeleton', style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
            ),
          ],
        ),
        if (_skeleton)
          AnimatedBuilder(
            animation: _shimmer,
            builder: (context, _) {
              final c = Color.lerp(tokens.bgElevated, tokens.borderSubtle, _shimmer.value) ?? tokens.bgElevated;
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(height: 12, width: double.infinity, decoration: BoxDecoration(color: c, borderRadius: tokens.radiusPill)),
                  const SizedBox(height: 8),
                  Container(height: 10, width: 160, decoration: BoxDecoration(color: c, borderRadius: tokens.radiusPill)),
                ],
              );
            },
          )
        else ...[
          ClipRRect(
            borderRadius: tokens.radiusPill,
            child: LinearProgressIndicator(
              value: _usage,
              minHeight: 9,
              backgroundColor: tokens.bgElevated,
              color: barColor,
            ),
          ),
          Slider(
            value: _usage,
            min: 0.1,
            max: 1.0,
            activeColor: barColor,
            onChanged: (v) => setState(() => _usage = v),
          ),
          Text(
            '${(_usage * 100).round()}% consumido (${_usage >= 0.9 ? 'Crítico' : (_usage >= 0.7 ? 'Atención' : 'Saludable')})',
            style: tokens.tabularStyle(fontSize: 12, color: barColor),
          ),
        ],
      ],
    );
  }
}
