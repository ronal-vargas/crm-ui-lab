import 'dart:ui';
import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// Niveles de refracción para tarjetas espaciales.
enum CrmGlassTier { primary, elevated, chrome }

/// Superficie reutilizable de cristal espacial multinivel con degradación
/// automática a tarjeta sólida cuando `tokens.glassCards == false`.
class CrmGlassSurface extends StatelessWidget {
  const CrmGlassSurface({
    super.key,
    required this.child,
    this.padding,
    this.borderRadius,
    this.tier = CrmGlassTier.primary,
    this.forceGlass = false,
    this.enableBackdropBlur = true,
    this.borderColor,
    this.backgroundColor,
    this.width,
    this.height,
  });

  final Widget child;
  final EdgeInsetsGeometry? padding;
  final BorderRadius? borderRadius;
  final CrmGlassTier tier;
  final bool forceGlass;
  final bool enableBackdropBlur;
  final Color? borderColor;
  final Color? backgroundColor;
  final double? width;
  final double? height;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final useGlass = forceGlass || tokens.glassCards;
    final radius = borderRadius ?? tokens.radiusLg;

    if (!useGlass) {
      return Container(
        width: width,
        height: height,
        padding: padding ?? EdgeInsets.all(tokens.cardPadding),
        decoration: BoxDecoration(
          color: backgroundColor ?? (tier == CrmGlassTier.elevated ? tokens.bgElevated : tokens.bgSurface),
          borderRadius: radius,
          border: Border.all(color: borderColor ?? tokens.borderSubtle),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: tokens.isDark ? 0.28 : 0.05),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Material(type: MaterialType.transparency, child: child),
      );
    }

    final sigma = switch (tier) {
      CrmGlassTier.primary => 16.0,
      CrmGlassTier.elevated => 22.0,
      CrmGlassTier.chrome => 28.0,
    };
    final fillAlpha = switch (tier) {
      CrmGlassTier.primary => tokens.isDark ? 0.62 : 0.72,
      CrmGlassTier.elevated => tokens.isDark ? 0.72 : 0.80,
      CrmGlassTier.chrome => tokens.isDark ? 0.78 : 0.82,
    };
    final baseFill = backgroundColor ?? tokens.bgSurface;
    final specular = borderColor ??
        (tokens.isDark
            ? Colors.white.withValues(alpha: 0.16)
            : Colors.white.withValues(alpha: 0.65));

    final inner = Container(
      width: width,
      height: height,
      padding: padding ?? EdgeInsets.all(tokens.cardPadding),
      decoration: BoxDecoration(
        color: baseFill.withValues(alpha: fillAlpha),
        borderRadius: radius,
        border: Border.all(color: specular, width: 1),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            (tokens.isDark ? Colors.white : Colors.white).withValues(alpha: tokens.isDark ? 0.09 : 0.34),
            baseFill.withValues(alpha: fillAlpha),
          ],
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: tokens.isDark ? 0.40 : 0.10),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Material(type: MaterialType.transparency, child: child),
    );

    return ClipRRect(
      borderRadius: radius,
      child: enableBackdropBlur
          ? BackdropFilter(
              filter: ImageFilter.blur(sigmaX: sigma, sigmaY: sigma),
              child: inner,
            )
          : inner,
    );
  }
}

/// Elemento de navegación para [CrmGlassSidebar].
class CrmSidebarDestination {
  const CrmSidebarDestination({
    required this.id,
    required this.label,
    required this.icon,
    this.badge,
  });

  final String id;
  final String label;
  final IconData icon;
  final String? badge;
}

/// Barra lateral colapsable de cristal espacial para tablet/escritorio.
class CrmGlassSidebar extends StatefulWidget {
  const CrmGlassSidebar({
    super.key,
    required this.destinations,
    required this.selectedId,
    required this.onSelect,
    required this.glassEnabled,
    required this.onToggleGlass,
    this.unreadMessages = 3,
    this.brandTitle = 'CRM UI Lab',
    this.brandSubtitle = 'Flutter Kit · 43',
  });

  final List<CrmSidebarDestination> destinations;
  final String selectedId;
  final ValueChanged<String> onSelect;
  final bool glassEnabled;
  final ValueChanged<bool> onToggleGlass;
  final int unreadMessages;
  final String brandTitle;
  final String brandSubtitle;

  @override
  State<CrmGlassSidebar> createState() => _CrmGlassSidebarState();
}

class _CrmGlassSidebarState extends State<CrmGlassSidebar> {
  bool _expanded = true;

  @override
  Widget build(BuildContext context) {
    final tokens = CrmTokens.of(context);
    final targetWidth = _expanded ? 240.0 : 68.0;

    return AnimatedContainer(
      duration: const Duration(milliseconds: 240),
      curve: Curves.easeOutCubic,
      width: targetWidth,
      margin: const EdgeInsets.all(12),
      child: CrmGlassSurface(
        tier: CrmGlassTier.chrome,
        padding: EdgeInsets.symmetric(horizontal: _expanded ? 12 : 8, vertical: 14),
        child: Column(
          crossAxisAlignment: _expanded ? CrossAxisAlignment.stretch : CrossAxisAlignment.center,
          children: [
            InkWell(
              onTap: () => setState(() => _expanded = !_expanded),
              borderRadius: tokens.radiusMd,
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 2),
                child: Row(
                  mainAxisAlignment: _expanded ? MainAxisAlignment.start : MainAxisAlignment.center,
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: tokens.ctaSolidBg,
                        borderRadius: tokens.radiusMd,
                      ),
                      child: Icon(Icons.bolt_rounded, color: tokens.ctaSolidFg, size: 20),
                    ),
                    if (_expanded) ...[
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              widget.brandTitle,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700, color: tokens.textPrimary),
                            ),
                            Text(
                              widget.brandSubtitle,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 11, color: tokens.textMuted),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Expanded(
              child: ListView.separated(
                itemCount: widget.destinations.length,
                separatorBuilder: (_, __) => const SizedBox(height: 6),
                itemBuilder: (context, index) {
                  final dest = widget.destinations[index];
                  final active = dest.id == widget.selectedId;
                  return Tooltip(
                    message: dest.label,
                    child: InkWell(
                      onTap: () => widget.onSelect(dest.id),
                      borderRadius: tokens.radiusMd,
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 180),
                        padding: EdgeInsets.symmetric(horizontal: _expanded ? 12 : 0, vertical: 10),
                        decoration: BoxDecoration(
                          color: active ? tokens.accentSelection : Colors.transparent,
                          borderRadius: tokens.radiusMd,
                          border: Border.all(
                            color: active ? tokens.accentPrimary.withValues(alpha: 0.45) : Colors.transparent,
                          ),
                        ),
                        child: Row(
                          mainAxisAlignment: _expanded ? MainAxisAlignment.start : MainAxisAlignment.center,
                          children: [
                            Icon(
                              dest.icon,
                              size: 19,
                              color: active ? tokens.accentPrimary : tokens.textSecondary,
                            ),
                            if (_expanded) ...[
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  dest.label,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                                    color: active ? tokens.textPrimary : tokens.textSecondary,
                                  ),
                                ),
                              ),
                              if (dest.badge != null)
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: active ? tokens.accentPrimary : tokens.bgElevated,
                                    borderRadius: tokens.radiusPill,
                                  ),
                                  child: Text(
                                    dest.badge!,
                                    style: TextStyle(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                      color: active ? tokens.accentFg : tokens.textSecondary,
                                    ),
                                  ),
                                ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            const Divider(height: 20),
            InkWell(
              onTap: () => widget.onToggleGlass(!widget.glassEnabled),
              borderRadius: tokens.radiusMd,
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
                child: Row(
                  mainAxisAlignment: _expanded ? MainAxisAlignment.spaceBetween : MainAxisAlignment.center,
                  children: [
                    Expanded(
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        mainAxisAlignment: _expanded ? MainAxisAlignment.start : MainAxisAlignment.center,
                        children: [
                          Icon(
                            widget.glassEnabled ? Icons.blur_on_rounded : Icons.blur_off_rounded,
                            size: 18,
                            color: widget.glassEnabled ? tokens.accentPrimary : tokens.textMuted,
                          ),
                          if (_expanded) ...[
                            const SizedBox(width: 8),
                            Flexible(
                              child: Text(
                                'Modo cristal',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, color: tokens.textPrimary),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                    if (_expanded) ...[
                      const SizedBox(width: 8),
                      Container(
                        width: 34,
                        height: 20,
                        padding: const EdgeInsets.all(2),
                        decoration: BoxDecoration(
                          color: widget.glassEnabled ? tokens.accentPrimary : tokens.borderControl,
                          borderRadius: tokens.radiusPill,
                        ),
                        alignment: widget.glassEnabled ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          width: 16,
                          height: 16,
                          decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
