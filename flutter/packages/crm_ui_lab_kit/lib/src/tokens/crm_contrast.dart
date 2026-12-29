import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'crm_tokens.dart';

/// Resultado de auditoría de un par cromático WCAG 2.2 + APCA Lc.
@immutable
class CrmContrastPairResult {
  const CrmContrastPairResult({
    required this.name,
    required this.foreground,
    required this.background,
    required this.ratio,
    required this.minRatio,
    required this.apcaLc,
  });

  final String name;
  final Color foreground;
  final Color background;
  final double ratio;
  final double minRatio;
  final double apcaLc;

  bool get passesAa => ratio + 0.005 >= minRatio;
  bool get passesAaa => ratio >= 7.0;
}

/// Motor puro Dart de contraste WCAG 2.2 AA/AAA y puntuación perceptual APCA Lc.
class CrmContrast {
  const CrmContrast._();

  static int _channelTo255(double c) => (c * 255.0).round().clamp(0, 255);

  static double _srgbToLinear(double channel01) {
    return channel01 <= 0.04045
        ? channel01 / 12.92
        : math.pow((channel01 + 0.055) / 1.055, 2.4).toDouble();
  }

  static double relativeLuminance(Color color) {
    final r = _srgbToLinear(color.r);
    final g = _srgbToLinear(color.g);
    final b = _srgbToLinear(color.b);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /// Ratio WCAG 2.2 entre 1.0 y 21.0.
  static double wcagRatio(Color fg, Color bg) {
    final l1 = relativeLuminance(fg);
    final l2 = relativeLuminance(bg);
    final lighter = math.max(l1, l2);
    final darker = math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /// Aproximación APCA-W3 (0.0.98G) devolviendo Lc con signo.
  static double apcaLc(Color text, Color bg) {
    double toY(Color c) {
      final r = math.pow(_channelTo255(c.r) / 255.0, 2.4).toDouble();
      final g = math.pow(_channelTo255(c.g) / 255.0, 2.4).toDouble();
      final b = math.pow(_channelTo255(c.b) / 255.0, 2.4).toDouble();
      return 0.2126729 * r + 0.7151522 * g + 0.0721750 * b;
    }

    var yTxt = toY(text);
    var yBg = toY(bg);
    if (yTxt < 0.022) yTxt += math.pow(0.022 - yTxt, 1.414).toDouble();
    if (yBg < 0.022) yBg += math.pow(0.022 - yBg, 1.414).toDouble();

    if ((yBg - yTxt).abs() < 0.0005) return 0.0;

    if (yBg > yTxt) {
      final sapc = (math.pow(yBg, 0.56) - math.pow(yTxt, 0.57)).toDouble() * 1.14;
      return sapc < 0.1 ? 0.0 : (sapc - 0.027) * 100.0;
    } else {
      final sapc = (math.pow(yBg, 0.65) - math.pow(yTxt, 0.62)).toDouble() * 1.14;
      return sapc > -0.1 ? 0.0 : (sapc + 0.027) * 100.0;
    }
  }

  /// Audita los 8 pares semánticos principales del skin.
  static List<CrmContrastPairResult> audit(CrmTokens tokens) {
    CrmContrastPairResult check(String name, Color fg, Color bg, double minRatio) {
      return CrmContrastPairResult(
        name: name,
        foreground: fg,
        background: bg,
        ratio: wcagRatio(fg, bg),
        minRatio: minRatio,
        apcaLc: apcaLc(fg, bg),
      );
    }

    return [
      check('Texto primario / Sup.', tokens.textPrimary, tokens.bgSurface, 4.5),
      check('Texto secundario / Sup.', tokens.textSecondary, tokens.bgSurface, 4.5),
      check('Texto muted / Sup.', tokens.textMuted, tokens.bgSurface, 3.0),
      check('Borde control / Sup.', tokens.borderControl, tokens.bgSurface, 3.0),
      check('CTA sólido', tokens.ctaSolidFg, tokens.ctaSolidBg, 4.5),
      check('Estado OK', tokens.statusOkFg, tokens.statusOkBg, 4.5),
      check('Estado Warn', tokens.statusWarnFg, tokens.statusWarnBg, 4.5),
      check('Estado Error', tokens.statusErrFg, tokens.statusErrBg, 4.5),
    ];
  }
}
