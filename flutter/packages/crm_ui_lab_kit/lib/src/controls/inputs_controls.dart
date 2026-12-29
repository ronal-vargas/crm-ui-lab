import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../tokens/crm_tokens.dart';

/// #01 · Campo de correo con validación tardía (solo valida tras salir del foco).
class CrmLateValidationField extends StatefulWidget {
  const CrmLateValidationField({
    super.key,
    this.label = 'Correo corporativo',
    this.hint = 'nombre@empresa.com',
    this.onChanged,
  });

  final String label;
  final String hint;
  final ValueChanged<String>? onChanged;

  @override
  State<CrmLateValidationField> createState() => _CrmLateValidationFieldState();
}

class _CrmLateValidationFieldState extends State<CrmLateValidationField> {
  final _controller = TextEditingController();
  final _focusNode = FocusNode();
  bool _touched = false;
  String? _error;

  static final RegExp _emailRe = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$');

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(() {
      if (!_focusNode.hasFocus) {
        setState(() {
          _touched = true;
          _validate(_controller.text);
        });
      }
    });
  }

  void _validate(String value) {
    if (value.trim().isEmpty) {
      _error = 'Ingresa un correo corporativo.';
    } else if (!_emailRe.hasMatch(value.trim())) {
      _error = 'Formato inválido. Ejemplo: ana@empresa.com';
    } else {
      _error = null;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final isValid = _touched && _error == null && _controller.text.isNotEmpty;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(widget.label, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
        const SizedBox(height: 6),
        TextField(
          controller: _controller,
          focusNode: _focusNode,
          keyboardType: TextInputType.emailAddress,
          onChanged: (v) {
            if (_touched) {
              setState(() => _validate(v));
            }
            widget.onChanged?.call(v);
          },
          decoration: InputDecoration(
            hintText: widget.hint,
            errorText: _touched ? _error : null,
            suffixIcon: isValid
                ? Icon(Icons.check_circle_rounded, color: tokens.statusOkFg, size: 18)
                : (_touched && _error != null
                    ? Icon(Icons.error_outline_rounded, color: tokens.statusErrFg, size: 18)
                    : Icon(Icons.mail_outline_rounded, color: tokens.textMuted, size: 18)),
          ),
        ),
        const SizedBox(height: 6),
        Text(
          isValid ? 'Correo verificado en tiempo real.' : 'Escribe y sal del campo para disparar la validación.',
          style: TextStyle(fontSize: 11, color: isValid ? tokens.statusOkFg : tokens.textMuted),
        ),
      ],
    );
  }
}

class _UsdCurrencyFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final digits = newValue.text.replaceAll(RegExp(r'[^0-9]'), '');
    if (digits.isEmpty) {
      return const TextEditingValue(text: '', selection: TextSelection.collapsed(offset: 0));
    }
    final clean = digits.length > 9 ? digits.substring(0, 9) : digits;
    final buf = StringBuffer();
    for (var i = 0; i < clean.length; i++) {
      final posFromEnd = clean.length - i;
      buf.write(clean[i]);
      if (posFromEnd > 1 && posFromEnd % 3 == 1) buf.write(',');
    }
    final formatted = '\$${buf.toString()}';
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}

class _PhoneMaskFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    var digits = newValue.text.replaceAll(RegExp(r'[^0-9]'), '');
    if (digits.startsWith('1') && digits.length > 10) {
      digits = digits.substring(1);
    }
    if (digits.length > 10) digits = digits.substring(0, 10);
    if (digits.isEmpty) {
      return const TextEditingValue(text: '', selection: TextSelection.collapsed(offset: 0));
    }
    final buf = StringBuffer('+1 ');
    for (var i = 0; i < digits.length; i++) {
      if (i == 0) buf.write('(');
      buf.write(digits[i]);
      if (i == 2) buf.write(') ');
      if (i == 5) buf.write('-');
    }
    final formatted = buf.toString();
    return TextEditingValue(
      text: formatted,
      selection: TextSelection.collapsed(offset: formatted.length),
    );
  }
}

/// #02 · Entradas enmascaradas de moneda USD y teléfono con cifras tabulares.
class CrmMaskedCurrencyPhoneField extends StatefulWidget {
  const CrmMaskedCurrencyPhoneField({super.key});

  @override
  State<CrmMaskedCurrencyPhoneField> createState() => _CrmMaskedCurrencyPhoneFieldState();
}

class _CrmMaskedCurrencyPhoneFieldState extends State<CrmMaskedCurrencyPhoneField> {
  final _currencyCtrl = TextEditingController(text: r'$42,800');
  final _phoneCtrl = TextEditingController(text: '+1 (305) 555-0192');

  @override
  void dispose() {
    _currencyCtrl.dispose();
    _phoneCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Valor estimado (USD)', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
        const SizedBox(height: 6),
        TextField(
          controller: _currencyCtrl,
          keyboardType: TextInputType.number,
          inputFormatters: [_UsdCurrencyFormatter()],
          style: tokens.tabularStyle(fontSize: 14),
          decoration: const InputDecoration(
            prefixIcon: Icon(Icons.attach_money_rounded, size: 18),
            hintText: r'$0',
          ),
        ),
        const SizedBox(height: 10),
        Text('Teléfono directo', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
        const SizedBox(height: 6),
        TextField(
          controller: _phoneCtrl,
          keyboardType: TextInputType.phone,
          inputFormatters: [_PhoneMaskFormatter()],
          style: tokens.tabularStyle(fontSize: 14),
          decoration: const InputDecoration(
            prefixIcon: Icon(Icons.call_outlined, size: 18),
            hintText: '+1 (000) 000-0000',
          ),
        ),
      ],
    );
  }
}

/// #03 · Token API con medidor de entropía de 4 barras, ver/ocultar y copiar.
class CrmCredentialTokenField extends StatefulWidget {
  const CrmCredentialTokenField({super.key, this.onNotify});

  final ValueChanged<String>? onNotify;

  @override
  State<CrmCredentialTokenField> createState() => _CrmCredentialTokenFieldState();
}

class _CrmCredentialTokenFieldState extends State<CrmCredentialTokenField> {
  final _controller = TextEditingController(text: 'crm_live_9f8A3kL2xP7qM4zW');
  bool _obscured = true;

  int _strength(String s) {
    var score = 0;
    if (s.length >= 10) score++;
    if (s.length >= 18) score++;
    if (RegExp(r'[A-Z]').hasMatch(s) && RegExp(r'[a-z]').hasMatch(s)) score++;
    if (RegExp(r'[0-9]').hasMatch(s) && RegExp(r'[_!@#\$%\^&\*\-]').hasMatch(s)) score++;
    return score;
  }

  void _regenerate() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    final rand = math.Random();
    final suffix = List.generate(16, (_) => chars[rand.nextInt(chars.length)]).join();
    setState(() => _controller.text = 'crm_live_$suffix');
    widget.onNotify?.call('Nuevo token API generado');
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final score = _strength(_controller.text);
    final Color barColor = score <= 1
        ? tokens.statusErrFg
        : (score == 2 ? tokens.statusWarnFg : (score == 3 ? tokens.statusInfoFg : tokens.statusOkFg));
    final String label = switch (score) {
      0 || 1 => 'Débil',
      2 => 'Media',
      3 => 'Fuerte',
      _ => 'Alta entropía',
    };

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _controller,
          obscureText: _obscured,
          onChanged: (_) => setState(() {}),
          style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: tokens.textPrimary, letterSpacing: _obscured ? 2 : 0.3),
          decoration: InputDecoration(
            hintText: 'Token secreto',
            suffixIcon: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                IconButton(
                  tooltip: _obscured ? 'Mostrar' : 'Ocultar',
                  icon: Icon(_obscured ? Icons.visibility_outlined : Icons.visibility_off_outlined, size: 18),
                  onPressed: () => setState(() => _obscured = !_obscured),
                ),
                IconButton(
                  tooltip: 'Copiar token',
                  icon: const Icon(Icons.copy_rounded, size: 17),
                  onPressed: () {
                    Clipboard.setData(ClipboardData(text: _controller.text));
                    widget.onNotify?.call('Token copiado al portapapeles');
                  },
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: List.generate(4, (i) {
            return Expanded(
              child: Container(
                height: 5,
                margin: EdgeInsets.only(right: i < 3 ? 4 : 0),
                decoration: BoxDecoration(
                  color: i < score ? barColor : tokens.borderSubtle,
                  borderRadius: tokens.radiusPill,
                ),
              ),
            );
          }),
        ),
        const SizedBox(height: 6),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Flexible(
              child: Text(
                'Entropía: $label',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: barColor),
              ),
            ),
            const SizedBox(width: 6),
            TextButton.icon(
              style: TextButton.styleFrom(
                visualDensity: VisualDensity.compact,
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                foregroundColor: tokens.accentPrimary,
              ),
              onPressed: _regenerate,
              icon: const Icon(Icons.refresh_rounded, size: 15),
              label: const Text('Rotar', style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600)),
            ),
          ],
        ),
      ],
    );
  }
}

/// #04 · Buscador global con insignia de atajo y contador.
class CrmGlobalSearchField extends StatefulWidget {
  const CrmGlobalSearchField({
    super.key,
    this.hint = 'Buscar tratos, cuentas o #38...',
    this.matchCount,
    this.onChanged,
  });

  final String hint;
  final int? matchCount;
  final ValueChanged<String>? onChanged;

  @override
  State<CrmGlobalSearchField> createState() => _CrmGlobalSearchFieldState();
}

class _CrmGlobalSearchFieldState extends State<CrmGlobalSearchField> {
  final _ctrl = TextEditingController();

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
        TextField(
          controller: _ctrl,
          onChanged: (v) {
            setState(() {});
            widget.onChanged?.call(v);
          },
          decoration: InputDecoration(
            prefixIcon: Icon(Icons.search_rounded, size: 19, color: tokens.textMuted),
            hintText: widget.hint,
            suffixIcon: _ctrl.text.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.close_rounded, size: 18),
                    onPressed: () {
                      _ctrl.clear();
                      setState(() {});
                      widget.onChanged?.call('');
                    },
                  )
                : Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: Center(
                      widthFactor: 1,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                        decoration: BoxDecoration(
                          color: tokens.bgSurface,
                          borderRadius: tokens.radiusSm,
                          border: Border.all(color: tokens.borderSubtle),
                        ),
                        child: Text('Ctrl K', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: tokens.textMuted)),
                      ),
                    ),
                  ),
          ),
        ),
        if (_ctrl.text.isNotEmpty || widget.matchCount != null) ...[
          const SizedBox(height: 6),
          Text(
            widget.matchCount != null
                ? '${widget.matchCount} coincidencias activas'
                : 'Filtrando por "${_ctrl.text.trim()}"',
            style: TextStyle(fontSize: 11.5, color: tokens.textMuted),
          ),
        ],
      ],
    );
  }
}

/// #05 · Stepper numérico con mantener-presionado y saltos ×1 / ×5 / ×10.
class CrmNumericStepper extends StatefulWidget {
  const CrmNumericStepper({super.key, this.initialValue = 12, this.min = 0, this.max = 200});

  final int initialValue;
  final int min;
  final int max;

  @override
  State<CrmNumericStepper> createState() => _CrmNumericStepperState();
}

class _CrmNumericStepperState extends State<CrmNumericStepper> {
  late int _value;
  int _step = 1;
  Timer? _repeatTimer;

  @override
  void initState() {
    super.initState();
    _value = widget.initialValue;
  }

  void _bump(int delta) {
    setState(() {
      _value = (_value + delta).clamp(widget.min, widget.max);
    });
  }

  void _startHold(int delta) {
    _bump(delta);
    _repeatTimer?.cancel();
    _repeatTimer = Timer.periodic(const Duration(milliseconds: 110), (_) => _bump(delta));
  }

  void _stopHold() {
    _repeatTimer?.cancel();
    _repeatTimer = null;
  }

  @override
  void dispose() {
    _repeatTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Wrap(
      spacing: 10,
      runSpacing: 10,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        Container(
          decoration: BoxDecoration(
            color: tokens.bgElevated,
            borderRadius: tokens.radiusMd,
            border: Border.all(color: tokens.borderSubtle),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              GestureDetector(
                onTapDown: (_) => _startHold(-_step),
                onTapUp: (_) => _stopHold(),
                onTapCancel: _stopHold,
                child: SizedBox(
                  width: 38,
                  height: tokens.controlHeight,
                  child: Icon(Icons.remove_rounded, size: 18, color: tokens.textPrimary),
                ),
              ),
              Container(
                constraints: const BoxConstraints(minWidth: 52),
                alignment: Alignment.center,
                child: Text('$_value', style: tokens.tabularStyle(fontSize: 15, fontWeight: FontWeight.w700)),
              ),
              GestureDetector(
                onTapDown: (_) => _startHold(_step),
                onTapUp: (_) => _stopHold(),
                onTapCancel: _stopHold,
                child: SizedBox(
                  width: 38,
                  height: tokens.controlHeight,
                  child: Icon(Icons.add_rounded, size: 18, color: tokens.textPrimary),
                ),
              ),
            ],
          ),
        ),
        Wrap(
          spacing: 6,
          children: [1, 5, 10].map((s) {
            final active = _step == s;
            return ChoiceChip(
              label: Text('×$s'),
              selected: active,
              onSelected: (_) => setState(() => _step = s),
              selectedColor: tokens.accentSelection,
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
      ],
    );
  }
}

/// #06 · Deslizadores de probabilidad (%) y rango presupuestario (USD).
class CrmDualSliders extends StatefulWidget {
  const CrmDualSliders({super.key});

  @override
  State<CrmDualSliders> createState() => _CrmDualSlidersState();
}

class _CrmDualSlidersState extends State<CrmDualSliders> {
  double _prob = 68;
  RangeValues _budget = const RangeValues(18000, 56000);

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Probabilidad de cierre', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(color: tokens.accentSelection, borderRadius: tokens.radiusPill),
              child: Text('${_prob.round()}%', style: tokens.tabularStyle(fontSize: 12, color: tokens.accentPrimary)),
            ),
          ],
        ),
        SliderTheme(
          data: SliderThemeData(
            activeTrackColor: tokens.accentPrimary,
            inactiveTrackColor: tokens.borderSubtle,
            thumbColor: tokens.accentPrimary,
            overlayColor: tokens.accentSelection,
          ),
          child: Slider(
            value: _prob,
            min: 0,
            max: 100,
            onChanged: (v) => setState(() => _prob = v),
          ),
        ),
        const SizedBox(height: 6),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Rango de trato', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary)),
            Text(
              '\$${(_budget.start / 1000).round()}k – \$${(_budget.end / 1000).round()}k',
              style: tokens.tabularStyle(fontSize: 12, color: tokens.textPrimary),
            ),
          ],
        ),
        SliderTheme(
          data: SliderThemeData(
            activeTrackColor: tokens.ctaSolidBg,
            inactiveTrackColor: tokens.borderSubtle,
            thumbColor: tokens.ctaSolidBg,
            overlayColor: tokens.accentSelection,
          ),
          child: RangeSlider(
            values: _budget,
            min: 5000,
            max: 85000,
            divisions: 16,
            onChanged: (v) => setState(() => _budget = v),
          ),
        ),
      ],
    );
  }
}

/// #07 · Área de texto auto-expansible con contador de caracteres.
class CrmAutoGrowTextarea extends StatefulWidget {
  const CrmAutoGrowTextarea({super.key, this.maxLength = 240});

  final int maxLength;

  @override
  State<CrmAutoGrowTextarea> createState() => _CrmAutoGrowTextareaState();
}

class _CrmAutoGrowTextareaState extends State<CrmAutoGrowTextarea> {
  final _ctrl = TextEditingController(
    text: 'Cliente solicitó SLA de migración y descuento por volumen para 45 licencias anuales.',
  );

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final len = _ctrl.text.length;
    final ratio = len / widget.maxLength;
    final counterColor = ratio >= 0.92
        ? tokens.statusErrFg
        : (ratio >= 0.75 ? tokens.statusWarnFg : tokens.textMuted);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _ctrl,
          minLines: 2,
          maxLines: 6,
          maxLength: widget.maxLength,
          onChanged: (_) => setState(() {}),
          decoration: const InputDecoration(
            hintText: 'Notas ejecutivas de la cuenta...',
            counterText: '',
          ),
        ),
        const SizedBox(height: 6),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Crece automáticamente con tu nota', style: TextStyle(fontSize: 11, color: tokens.textMuted)),
            Text('$len / ${widget.maxLength}', style: tokens.tabularStyle(fontSize: 11.5, color: counterColor)),
          ],
        ),
      ],
    );
  }
}
