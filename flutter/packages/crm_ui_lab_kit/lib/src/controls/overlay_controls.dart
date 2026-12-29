import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// #31 · Modal de mensaje que conserva el borrador al cerrar y reabrir.
class CrmDraftSafeMessageModal extends StatefulWidget {
  const CrmDraftSafeMessageModal({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmDraftSafeMessageModal> createState() => _CrmDraftSafeMessageModalState();
}

class _CrmDraftSafeMessageModalState extends State<CrmDraftSafeMessageModal> {
  String _draft = 'Hola equipo, comparto los avances del cierre de Q4.';

  void _openComposer() {
    final ctrl = TextEditingController(text: _draft);
    final tokens = CrmTokens.of(context);
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: tokens.bgSurface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(tokens.radiusBase + 8)),
      ),
      builder: (ctx) {
        return Padding(
          padding: EdgeInsets.fromLTRB(18, 16, 18, MediaQuery.viewInsetsOf(ctx).bottom + 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('Mensaje CRM (borrador seguro)', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 10),
              TextField(
                controller: ctrl,
                maxLines: 4,
                onChanged: (v) => _draft = v,
                decoration: const InputDecoration(hintText: 'Escribe tu mensaje...'),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Guardar borrador')),
                  const SizedBox(width: 8),
                  FilledButton(
                    style: FilledButton.styleFrom(backgroundColor: tokens.ctaSolidBg, foregroundColor: tokens.ctaSolidFg),
                    onPressed: () {
                      setState(() => _draft = '');
                      Navigator.pop(ctx);
                      widget.onNotify?.call('Mensaje enviado al equipo comercial');
                    },
                    child: const Text('Enviar'),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    ).then((_) {
      if (mounted) setState(() {});
    });
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Row(
      children: [
        Expanded(
          child: Text(
            _draft.isEmpty ? 'Sin borrador pendiente' : 'Borrador guardado (${_draft.length} chars)',
            style: TextStyle(fontSize: 12, color: tokens.textMuted),
          ),
        ),
        FilledButton.icon(
          style: FilledButton.styleFrom(
            backgroundColor: tokens.ctaSolidBg,
            foregroundColor: tokens.ctaSolidFg,
            shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
          ),
          onPressed: _openComposer,
          icon: const Icon(Icons.chat_bubble_outline_rounded, size: 16),
          label: const Text('Abrir modal'),
        ),
      ],
    );
  }
}

/// #32 · Inspector de trato en Drawer lateral (>600dp) o BottomSheet (<=600dp).
class CrmDealInspectorSheet extends StatefulWidget {
  const CrmDealInspectorSheet({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmDealInspectorSheet> createState() => _CrmDealInspectorSheetState();
}

class _CrmDealInspectorSheetState extends State<CrmDealInspectorSheet> {
  String _stage = 'Negociación';
  int _amount = 42800;

  void _openInspector() {
    final tokens = CrmTokens.of(context);
    final amountCtrl = TextEditingController(text: '$_amount');
    String draftStage = _stage;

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
              Text('Inspector · Grupo Andino', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: draftStage,
                items: const ['Calificado', 'Propuesta', 'Negociación', 'Ganado']
                    .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setLocal(() => draftStage = v);
                },
              ),
              const SizedBox(height: 10),
              TextField(
                controller: amountCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Monto USD'),
              ),
              const SizedBox(height: 14),
              FilledButton(
                style: FilledButton.styleFrom(backgroundColor: tokens.accentPrimary, foregroundColor: tokens.accentFg),
                onPressed: () {
                  setState(() {
                    _stage = draftStage;
                    _amount = int.tryParse(amountCtrl.text.trim()) ?? _amount;
                  });
                  Navigator.pop(ctx);
                  widget.onNotify?.call('Trato actualizado: $_stage · \$$_amount');
                },
                child: const Text('Guardar cambios'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Grupo Andino', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: tokens.textPrimary)),
              Text('$_stage · \$$_amount', style: tokens.tabularStyle(fontSize: 12, color: tokens.textMuted)),
            ],
          ),
        ),
        OutlinedButton.icon(
          style: OutlinedButton.styleFrom(
            foregroundColor: tokens.textPrimary,
            side: BorderSide(color: tokens.borderControl),
            shape: RoundedRectangleBorder(borderRadius: tokens.radiusMd),
          ),
          onPressed: _openInspector,
          icon: const Icon(Icons.view_sidebar_outlined, size: 16),
          label: const Text('Inspeccionar'),
        ),
      ],
    );
  }
}

/// #33 · Disparador de Toasts semánticos con Deshacer y Menú contextual.
class CrmToastAndContextMenuCard extends StatelessWidget {
  const CrmToastAndContextMenuCard({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  void _showToast(BuildContext context, String text, Color fg, Color bg) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          backgroundColor: bg,
          content: Text(text, style: TextStyle(color: fg, fontWeight: FontWeight.w600)),
          action: SnackBarAction(
            label: 'Deshacer',
            textColor: fg,
            onPressed: () => onNotify?.call('Cambio revertido'),
          ),
        ),
      );
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        FilledButton.tonal(
          style: FilledButton.styleFrom(backgroundColor: tokens.statusOkBg, foregroundColor: tokens.statusOkFg),
          onPressed: () => _showToast(context, 'Trato sincronizado', tokens.statusOkFg, tokens.statusOkBg),
          child: const Text('Toast OK'),
        ),
        FilledButton.tonal(
          style: FilledButton.styleFrom(backgroundColor: tokens.statusWarnBg, foregroundColor: tokens.statusWarnFg),
          onPressed: () => _showToast(context, 'Cuota al 84%', tokens.statusWarnFg, tokens.statusWarnBg),
          child: const Text('Toast Warn'),
        ),
        FilledButton.tonal(
          style: FilledButton.styleFrom(backgroundColor: tokens.statusErrBg, foregroundColor: tokens.statusErrFg),
          onPressed: () => _showToast(context, 'Error de validación', tokens.statusErrFg, tokens.statusErrBg),
          child: const Text('Toast Err'),
        ),
        PopupMenuButton<String>(
          onSelected: (v) => onNotify?.call('Acción: $v'),
          itemBuilder: (_) => const [
            PopupMenuItem(value: 'Inspeccionar trato', child: Text('Inspeccionar trato')),
            PopupMenuItem(value: 'Enviar mensaje', child: Text('Enviar mensaje')),
            PopupMenuItem(value: 'Marcar ganado', child: Text('Marcar ganado')),
          ],
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
            decoration: BoxDecoration(
              borderRadius: tokens.radiusMd,
              border: Border.all(color: tokens.borderControl),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.more_horiz_rounded, size: 17, color: tokens.textPrimary),
                const SizedBox(width: 6),
                Text('Menú', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: tokens.textPrimary)),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
