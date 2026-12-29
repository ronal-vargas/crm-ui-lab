import 'dart:ui' show FontFeature, lerpDouble;
import 'package:flutter/material.dart';

/// Identificadores de los 9 skins oficiales de CRM UI Lab.
enum CrmSkinId {
  twentyLight,
  linearDark,
  espressoMono,
  graphiteLime,
  vertixGlass,
  refractDark,
  limoraOlive,
  folioPaper,
  crmV2Volt,
}

/// Tipos de fondo ambiental soportados por [CrmAmbientStage].
enum CrmBackgroundKind {
  none,
  mesh,
  aurora,
  image,
  dither,
  dots,
  spatial,
}

/// Escenas arquitectónicas para el fondo `spatial` (#06).
enum CrmSpatialScene {
  sunlit,
  noir,
  atelier,
}

/// Tokens semánticos completos de CRM UI Lab como [ThemeExtension].
@immutable
class CrmTokens extends ThemeExtension<CrmTokens> {
  const CrmTokens({
    required this.id,
    required this.slug,
    required this.label,
    required this.swatch,
    required this.bgCanvas,
    required this.bgSurface,
    required this.bgElevated,
    required this.borderSubtle,
    required this.borderControl,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.accentPrimary,
    required this.accentFg,
    required this.accentSelection,
    required this.voltHighlight,
    required this.ctaSolidBg,
    required this.ctaSolidFg,
    required this.statusOkFg,
    required this.statusOkBg,
    required this.statusWarnFg,
    required this.statusWarnBg,
    required this.statusErrFg,
    required this.statusErrBg,
    required this.statusInfoFg,
    required this.statusInfoBg,
    required this.radiusBase,
    required this.densityScale,
    required this.glassCards,
    required this.background,
    required this.spatialScene,
    required this.fontFamily,
  });

  final CrmSkinId id;
  final String slug;
  final String label;
  final Color swatch;
  final Color bgCanvas;
  final Color bgSurface;
  final Color bgElevated;
  final Color borderSubtle;
  final Color borderControl;
  final Color textPrimary;
  final Color textSecondary;
  final Color textMuted;
  final Color accentPrimary;
  final Color accentFg;
  final Color accentSelection;
  final Color voltHighlight;
  final Color ctaSolidBg;
  final Color ctaSolidFg;
  final Color statusOkFg;
  final Color statusOkBg;
  final Color statusWarnFg;
  final Color statusWarnBg;
  final Color statusErrFg;
  final Color statusErrBg;
  final Color statusInfoFg;
  final Color statusInfoBg;
  final double radiusBase;
  final double densityScale;
  final bool glassCards;
  final CrmBackgroundKind background;
  final CrmSpatialScene spatialScene;
  final String fontFamily;

  bool get isDark => bgCanvas.computeLuminance() < 0.25;
  bool get isCompact => densityScale < 0.9;

  double get controlHeight => 38.0 * densityScale;
  double get controlHeightSm => 32.0 * densityScale;
  double get cardPadding => 16.0 * (isCompact ? 0.8 : 1.0);
  double get sectionGap => 12.0 * (isCompact ? 0.78 : 1.0);

  BorderRadius get radiusSm => BorderRadius.circular((radiusBase * 0.65).clamp(0, 10));
  BorderRadius get radiusMd => BorderRadius.circular(radiusBase);
  BorderRadius get radiusLg => BorderRadius.circular((radiusBase * 1.4).clamp(0, 20));
  BorderRadius get radiusPill => BorderRadius.circular(999);

  TextStyle tabularStyle({
    double fontSize = 14,
    FontWeight fontWeight = FontWeight.w600,
    Color? color,
  }) {
    return TextStyle(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color ?? textPrimary,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
  }

  /// Recupera los [CrmTokens] activos o devuelve un fallback seguro.
  static CrmTokens of(BuildContext context) {
    final ext = Theme.of(context).extension<CrmTokens>();
    if (ext != null) return ext;
    return _fallback;
  }

  static const CrmTokens _fallback = CrmTokens(
    id: CrmSkinId.vertixGlass,
    slug: 'vertix-glass',
    label: 'Vertix Spatial Glass',
    swatch: Color(0xFF0F7B6C),
    bgCanvas: Color(0xFFD6CDC1),
    bgSurface: Color(0xFFFAF8F5),
    bgElevated: Color(0xFFEFEAE2),
    borderSubtle: Color(0xFFDED7CC),
    borderControl: Color(0xFF7D756B),
    textPrimary: Color(0xFF161412),
    textSecondary: Color(0xFF3B3631),
    textMuted: Color(0xFF5E5850),
    accentPrimary: Color(0xFF0F7B6C),
    accentFg: Color(0xFFFFFFFF),
    accentSelection: Color(0x1F0F7B6C),
    voltHighlight: Color(0xFF0F7B6C),
    ctaSolidBg: Color(0xFF161412),
    ctaSolidFg: Color(0xFFFFFFFF),
    statusOkFg: Color(0xFF0E6235),
    statusOkBg: Color(0xFFE3F5EA),
    statusWarnFg: Color(0xFF784500),
    statusWarnBg: Color(0xFFFDF1D6),
    statusErrFg: Color(0xFF991B22),
    statusErrBg: Color(0xFFFCE8E8),
    statusInfoFg: Color(0xFF0B5D56),
    statusInfoBg: Color(0xFFDCF2EF),
    radiusBase: 12,
    densityScale: 1.0,
    glassCards: true,
    background: CrmBackgroundKind.spatial,
    spatialScene: CrmSpatialScene.sunlit,
    fontFamily: 'Inter',
  );

  @override
  CrmTokens copyWith({
    CrmSkinId? id,
    String? slug,
    String? label,
    Color? swatch,
    Color? bgCanvas,
    Color? bgSurface,
    Color? bgElevated,
    Color? borderSubtle,
    Color? borderControl,
    Color? textPrimary,
    Color? textSecondary,
    Color? textMuted,
    Color? accentPrimary,
    Color? accentFg,
    Color? accentSelection,
    Color? voltHighlight,
    Color? ctaSolidBg,
    Color? ctaSolidFg,
    Color? statusOkFg,
    Color? statusOkBg,
    Color? statusWarnFg,
    Color? statusWarnBg,
    Color? statusErrFg,
    Color? statusErrBg,
    Color? statusInfoFg,
    Color? statusInfoBg,
    double? radiusBase,
    double? densityScale,
    bool? glassCards,
    CrmBackgroundKind? background,
    CrmSpatialScene? spatialScene,
    String? fontFamily,
  }) {
    return CrmTokens(
      id: id ?? this.id,
      slug: slug ?? this.slug,
      label: label ?? this.label,
      swatch: swatch ?? this.swatch,
      bgCanvas: bgCanvas ?? this.bgCanvas,
      bgSurface: bgSurface ?? this.bgSurface,
      bgElevated: bgElevated ?? this.bgElevated,
      borderSubtle: borderSubtle ?? this.borderSubtle,
      borderControl: borderControl ?? this.borderControl,
      textPrimary: textPrimary ?? this.textPrimary,
      textSecondary: textSecondary ?? this.textSecondary,
      textMuted: textMuted ?? this.textMuted,
      accentPrimary: accentPrimary ?? this.accentPrimary,
      accentFg: accentFg ?? this.accentFg,
      accentSelection: accentSelection ?? this.accentSelection,
      voltHighlight: voltHighlight ?? this.voltHighlight,
      ctaSolidBg: ctaSolidBg ?? this.ctaSolidBg,
      ctaSolidFg: ctaSolidFg ?? this.ctaSolidFg,
      statusOkFg: statusOkFg ?? this.statusOkFg,
      statusOkBg: statusOkBg ?? this.statusOkBg,
      statusWarnFg: statusWarnFg ?? this.statusWarnFg,
      statusWarnBg: statusWarnBg ?? this.statusWarnBg,
      statusErrFg: statusErrFg ?? this.statusErrFg,
      statusErrBg: statusErrBg ?? this.statusErrBg,
      statusInfoFg: statusInfoFg ?? this.statusInfoFg,
      statusInfoBg: statusInfoBg ?? this.statusInfoBg,
      radiusBase: radiusBase ?? this.radiusBase,
      densityScale: densityScale ?? this.densityScale,
      glassCards: glassCards ?? this.glassCards,
      background: background ?? this.background,
      spatialScene: spatialScene ?? this.spatialScene,
      fontFamily: fontFamily ?? this.fontFamily,
    );
  }

  @override
  CrmTokens lerp(ThemeExtension<CrmTokens>? other, double t) {
    if (other is! CrmTokens) return this;
    return CrmTokens(
      id: t < 0.5 ? id : other.id,
      slug: t < 0.5 ? slug : other.slug,
      label: t < 0.5 ? label : other.label,
      swatch: Color.lerp(swatch, other.swatch, t) ?? swatch,
      bgCanvas: Color.lerp(bgCanvas, other.bgCanvas, t) ?? bgCanvas,
      bgSurface: Color.lerp(bgSurface, other.bgSurface, t) ?? bgSurface,
      bgElevated: Color.lerp(bgElevated, other.bgElevated, t) ?? bgElevated,
      borderSubtle: Color.lerp(borderSubtle, other.borderSubtle, t) ?? borderSubtle,
      borderControl: Color.lerp(borderControl, other.borderControl, t) ?? borderControl,
      textPrimary: Color.lerp(textPrimary, other.textPrimary, t) ?? textPrimary,
      textSecondary: Color.lerp(textSecondary, other.textSecondary, t) ?? textSecondary,
      textMuted: Color.lerp(textMuted, other.textMuted, t) ?? textMuted,
      accentPrimary: Color.lerp(accentPrimary, other.accentPrimary, t) ?? accentPrimary,
      accentFg: Color.lerp(accentFg, other.accentFg, t) ?? accentFg,
      accentSelection: Color.lerp(accentSelection, other.accentSelection, t) ?? accentSelection,
      voltHighlight: Color.lerp(voltHighlight, other.voltHighlight, t) ?? voltHighlight,
      ctaSolidBg: Color.lerp(ctaSolidBg, other.ctaSolidBg, t) ?? ctaSolidBg,
      ctaSolidFg: Color.lerp(ctaSolidFg, other.ctaSolidFg, t) ?? ctaSolidFg,
      statusOkFg: Color.lerp(statusOkFg, other.statusOkFg, t) ?? statusOkFg,
      statusOkBg: Color.lerp(statusOkBg, other.statusOkBg, t) ?? statusOkBg,
      statusWarnFg: Color.lerp(statusWarnFg, other.statusWarnFg, t) ?? statusWarnFg,
      statusWarnBg: Color.lerp(statusWarnBg, other.statusWarnBg, t) ?? statusWarnBg,
      statusErrFg: Color.lerp(statusErrFg, other.statusErrFg, t) ?? statusErrFg,
      statusErrBg: Color.lerp(statusErrBg, other.statusErrBg, t) ?? statusErrBg,
      statusInfoFg: Color.lerp(statusInfoFg, other.statusInfoFg, t) ?? statusInfoFg,
      statusInfoBg: Color.lerp(statusInfoBg, other.statusInfoBg, t) ?? statusInfoBg,
      radiusBase: lerpDouble(radiusBase, other.radiusBase, t) ?? radiusBase,
      densityScale: lerpDouble(densityScale, other.densityScale, t) ?? densityScale,
      glassCards: t < 0.5 ? glassCards : other.glassCards,
      background: t < 0.5 ? background : other.background,
      spatialScene: t < 0.5 ? spatialScene : other.spatialScene,
      fontFamily: t < 0.5 ? fontFamily : other.fontFamily,
    );
  }

  static String toHex(Color color) {
    final argb = color.toARGB32();
    final rgb = (argb & 0x00FFFFFF).toRadixString(16).padLeft(6, '0').toUpperCase();
    return '#$rgb';
  }

  String toCssRoot() {
    return '''/* CRM UI Lab — $label ($slug) */
:root {
  --bg-canvas: ${toHex(bgCanvas)};
  --bg-surface: ${toHex(bgSurface)};
  --bg-elevated: ${toHex(bgElevated)};
  --border-subtle: ${toHex(borderSubtle)};
  --border-control: ${toHex(borderControl)};
  --text-primary: ${toHex(textPrimary)};
  --text-secondary: ${toHex(textSecondary)};
  --text-muted: ${toHex(textMuted)};
  --accent-primary: ${toHex(accentPrimary)};
  --cta-solid-bg: ${toHex(ctaSolidBg)};
  --cta-solid-fg: ${toHex(ctaSolidFg)};
  --status-ok-fg: ${toHex(statusOkFg)};
  --status-ok-bg: ${toHex(statusOkBg)};
  --status-warn-fg: ${toHex(statusWarnFg)};
  --status-warn-bg: ${toHex(statusWarnBg)};
  --status-err-fg: ${toHex(statusErrFg)};
  --status-err-bg: ${toHex(statusErrBg)};
  --status-info-fg: ${toHex(statusInfoFg)};
  --status-info-bg: ${toHex(statusInfoBg)};
  --radius-base: ${radiusBase.round()}px;
}''';
  }

  String toDartSnippet() {
    final bgName = background.name;
    final sceneName = spatialScene.name;
    return '''// CRM UI Lab — $label
final tokens = CrmPresets.bySlug('$slug').copyWith(
  radiusBase: ${radiusBase.round()},
  densityScale: ${densityScale.toStringAsFixed(2)},
  glassCards: $glassCards,
  background: CrmBackgroundKind.$bgName,
  spatialScene: CrmSpatialScene.$sceneName,
);

MaterialApp(
  theme: CrmTheme.fromTokens(tokens),
  home: CrmAmbientStage(
    tokens: tokens,
    child: const Scaffold(
      backgroundColor: Colors.transparent,
      body: Center(child: Text('Listo para reusar')),
    ),
  ),
);''';
  }
}

/// Generador de [ThemeData] completo a partir de [CrmTokens].
class CrmTheme {
  const CrmTheme._();

  static ThemeData fromTokens(CrmTokens tokens) {
    final brightness = tokens.isDark ? Brightness.dark : Brightness.light;
    final colorScheme = ColorScheme(
      brightness: brightness,
      primary: tokens.accentPrimary,
      onPrimary: tokens.accentFg,
      secondary: tokens.ctaSolidBg,
      onSecondary: tokens.ctaSolidFg,
      error: tokens.statusErrFg,
      onError: tokens.statusErrBg,
      surface: tokens.bgSurface,
      onSurface: tokens.textPrimary,
      outline: tokens.borderControl,
      outlineVariant: tokens.borderSubtle,
    );

    final baseText = TextTheme(
      headlineSmall: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: tokens.textPrimary, letterSpacing: -0.4),
      titleLarge: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: tokens.textPrimary, letterSpacing: -0.3),
      titleMedium: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: tokens.textPrimary),
      titleSmall: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: tokens.textPrimary),
      bodyLarge: TextStyle(fontSize: 14, fontWeight: FontWeight.w400, color: tokens.textPrimary),
      bodyMedium: TextStyle(fontSize: 13, fontWeight: FontWeight.w400, color: tokens.textSecondary),
      bodySmall: TextStyle(fontSize: 12, fontWeight: FontWeight.w400, color: tokens.textMuted),
      labelLarge: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: tokens.textPrimary),
      labelMedium: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: tokens.textSecondary),
      labelSmall: TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: tokens.textMuted),
    );

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: tokens.bgCanvas,
      textTheme: baseText,
      fontFamilyFallback: const ['Roboto', 'Segoe UI', 'Helvetica Neue', 'sans-serif'],
      dividerColor: tokens.borderSubtle,
      extensions: [tokens],
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: tokens.bgElevated.withValues(alpha: tokens.glassCards ? 0.68 : 1.0),
        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10 * tokens.densityScale),
        hintStyle: TextStyle(color: tokens.textMuted, fontSize: 13),
        border: OutlineInputBorder(
          borderRadius: tokens.radiusMd,
          borderSide: BorderSide(color: tokens.borderControl),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: tokens.radiusMd,
          borderSide: BorderSide(color: tokens.borderSubtle),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: tokens.radiusMd,
          borderSide: BorderSide(color: tokens.accentPrimary, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: tokens.radiusMd,
          borderSide: BorderSide(color: tokens.statusErrFg, width: 1.3),
        ),
      ),
      tooltipTheme: TooltipThemeData(
        decoration: BoxDecoration(
          color: tokens.ctaSolidBg,
          borderRadius: tokens.radiusSm,
        ),
        textStyle: TextStyle(color: tokens.ctaSolidFg, fontSize: 11, fontWeight: FontWeight.w600),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: tokens.bgElevated,
        contentTextStyle: TextStyle(color: tokens.textPrimary, fontSize: 13),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: tokens.radiusMd,
          side: BorderSide(color: tokens.borderSubtle),
        ),
      ),
    );
  }
}
