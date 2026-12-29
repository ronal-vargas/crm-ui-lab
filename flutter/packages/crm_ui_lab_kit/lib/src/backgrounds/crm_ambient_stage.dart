import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../tokens/crm_tokens.dart';

/// Escenario de fondo ambiental que renderiza cualquiera de los 6 motores:
/// `mesh`, `aurora`, `image`, `dither`, `dots` y `spatial` (`sunlit`/`noir`/`atelier`).
class CrmAmbientStage extends StatefulWidget {
  const CrmAmbientStage({
    super.key,
    required this.tokens,
    required this.child,
    this.animate = true,
  });

  final CrmTokens tokens;
  final Widget child;
  final bool animate;

  @override
  State<CrmAmbientStage> createState() => _CrmAmbientStageState();
}

class _CrmAmbientStageState extends State<CrmAmbientStage> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  Offset? _pointer;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 18),
    );
    if (widget.animate && widget.tokens.background != CrmBackgroundKind.none) {
      _controller.repeat();
    }
  }

  @override
  void didUpdateWidget(covariant CrmAmbientStage oldWidget) {
    super.didUpdateWidget(oldWidget);
    final shouldRun = widget.animate &&
        (widget.tokens.background == CrmBackgroundKind.mesh ||
            widget.tokens.background == CrmBackgroundKind.aurora);
    if (shouldRun && !_controller.isAnimating) {
      _controller.repeat();
    } else if (!shouldRun && _controller.isAnimating) {
      _controller.stop();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = widget.tokens;
    return MouseRegion(
      onHover: (e) {
        if (tokens.background == CrmBackgroundKind.dots) {
          setState(() => _pointer = e.localPosition);
        }
      },
      onExit: (_) {
        if (_pointer != null) setState(() => _pointer = null);
      },
      child: Listener(
        onPointerMove: (e) {
          if (tokens.background == CrmBackgroundKind.dots) {
            setState(() => _pointer = e.localPosition);
          }
        },
        onPointerUp: (_) {
          if (_pointer != null && tokens.background == CrmBackgroundKind.dots) {
            setState(() => _pointer = null);
          }
        },
        child: ColoredBox(
          color: tokens.bgCanvas,
          child: Stack(
            fit: StackFit.expand,
            children: [
              if (tokens.background != CrmBackgroundKind.none)
                IgnorePointer(
                  child: RepaintBoundary(
                    child: AnimatedBuilder(
                      animation: _controller,
                      builder: (context, _) {
                        return CustomPaint(
                          painter: _AmbientPainter(
                            tokens: tokens,
                            t: _controller.value * math.pi * 2,
                            pointer: _pointer,
                          ),
                        );
                      },
                    ),
                  ),
                ),
              widget.child,
            ],
          ),
        ),
      ),
    );
  }
}

class _AmbientPainter extends CustomPainter {
  _AmbientPainter({
    required this.tokens,
    required this.t,
    this.pointer,
  });

  final CrmTokens tokens;
  final double t;
  final Offset? pointer;

  static const List<List<int>> _bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    switch (tokens.background) {
      case CrmBackgroundKind.none:
        return;
      case CrmBackgroundKind.mesh:
        _paintMesh(canvas, size);
      case CrmBackgroundKind.aurora:
        _paintAurora(canvas, size);
      case CrmBackgroundKind.image:
        _paintEditorialImage(canvas, size);
      case CrmBackgroundKind.dither:
        _paintDither(canvas, size);
      case CrmBackgroundKind.dots:
        _paintDots(canvas, size);
      case CrmBackgroundKind.spatial:
        _paintSpatial(canvas, size);
    }
  }

  void _paintMesh(Canvas canvas, Size size) {
    final blobs = [
      (Offset(0.18 + 0.08 * math.sin(t), 0.22 + 0.07 * math.cos(t * 0.8)), 0.52, const Color(0xFF2BFF4F)),
      (Offset(0.82 + 0.06 * math.cos(t * 0.9), 0.25 + 0.09 * math.sin(t)), 0.56, const Color(0xFF00B3FF)),
      (Offset(0.68 + 0.09 * math.sin(t * 0.7), 0.78 + 0.07 * math.cos(t)), 0.60, const Color(0xFF7A5CFF)),
      (Offset(0.24 + 0.07 * math.cos(t * 1.1), 0.76 + 0.08 * math.sin(t * 0.6)), 0.50, const Color(0xFFFF5AA0)),
    ];
    final alpha = tokens.isDark ? 0.30 : 0.22;
    for (final b in blobs) {
      final center = Offset(size.width * b.$1.dx, size.height * b.$1.dy);
      final radius = size.longestSide * b.$2;
      final paint = Paint()
        ..shader = RadialGradient(
          colors: [b.$3.withValues(alpha: alpha), b.$3.withValues(alpha: 0.0)],
        ).createShader(Rect.fromCircle(center: center, radius: radius));
      canvas.drawCircle(center, radius, paint);
    }
  }

  void _paintAurora(Canvas canvas, Size size) {
    final colors = [
      const Color(0xFF10B981),
      const Color(0xFF7C3AED),
      const Color(0xFF06B6D4),
    ];
    final alpha = tokens.isDark ? 0.26 : 0.16;
    for (var i = 0; i < colors.length; i++) {
      final path = Path();
      final baseY = size.height * (0.24 + i * 0.22);
      path.moveTo(0, baseY);
      for (double x = 0; x <= size.width; x += 24) {
        final wave = math.sin((x / size.width) * math.pi * 2 + t + i * 1.8) * (36 + i * 10);
        path.lineTo(x, baseY + wave);
      }
      path.lineTo(size.width, size.height);
      path.lineTo(0, size.height);
      path.close();

      final paint = Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            colors[i].withValues(alpha: alpha),
            colors[i].withValues(alpha: 0.0),
          ],
        ).createShader(Rect.fromLTWH(0, baseY - 60, size.width, size.height * 0.45));
      canvas.drawPath(path, paint);
    }
  }

  void _paintEditorialImage(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final p1 = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [
          tokens.accentPrimary.withValues(alpha: tokens.isDark ? 0.34 : 0.22),
          tokens.bgCanvas,
          tokens.ctaSolidBg.withValues(alpha: tokens.isDark ? 0.25 : 0.10),
        ],
      ).createShader(rect);
    canvas.drawRect(rect, p1);

    final archPaint = Paint()
      ..color = tokens.textPrimary.withValues(alpha: tokens.isDark ? 0.06 : 0.05)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    for (var i = 0; i < 4; i++) {
      canvas.drawCircle(
        Offset(size.width * 0.85, size.height * 0.18),
        size.shortestSide * (0.25 + i * 0.18),
        archPaint,
      );
    }
  }

  void _paintDither(Canvas canvas, Size size) {
    const double cell = 10.0;
    final dotPaint = Paint()..color = tokens.accentPrimary.withValues(alpha: tokens.isDark ? 0.22 : 0.16);
    for (double y = 0; y < size.height; y += cell) {
      final ny = y / size.height;
      final row = (y ~/ cell) & 3;
      for (double x = 0; x < size.width; x += cell) {
        final nx = x / size.width;
        final col = (x ~/ cell) & 3;
        final grad = (nx * 0.55 + ny * 0.45).clamp(0.0, 1.0);
        final threshold = (_bayer4[row][col] + 0.5) / 16.0;
        if (grad > threshold) {
          canvas.drawRect(Rect.fromLTWH(x, y, cell * 0.52, cell * 0.52), dotPaint);
        }
      }
    }
  }

  void _paintDots(Canvas canvas, Size size) {
    const double step = 20.0;
    final baseColor = tokens.isDark
        ? Colors.white.withValues(alpha: 0.14)
        : const Color(0xFF0F0F0E).withValues(alpha: 0.12);
    final activeColor = tokens.voltHighlight.withValues(alpha: 0.88);
    final paint = Paint()..style = PaintingStyle.fill;

    for (double y = step / 2; y < size.height; y += step) {
      for (double x = step / 2; x < size.width; x += step) {
        var dx = x;
        var dy = y;
        var r = 1.25;
        paint.color = baseColor;

        if (pointer != null) {
          final dist = (Offset(x, y) - pointer!).distance;
          if (dist < 110) {
            final factor = 1.0 - dist / 110.0;
            final angle = math.atan2(y - pointer!.dy, x - pointer!.dx);
            dx += math.cos(angle) * factor * 4.0;
            dy += math.sin(angle) * factor * 4.0;
            r = 1.25 + factor * 1.9;
            paint.color = Color.lerp(baseColor, activeColor, factor) ?? activeColor;
          }
        }
        canvas.drawCircle(Offset(dx, dy), r, paint);
      }
    }
  }

  void _paintSpatial(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final List<Color> baseGradient;
    final Color orbA;
    final Color orbB;

    switch (tokens.spatialScene) {
      case CrmSpatialScene.sunlit:
        baseGradient = const [Color(0xFFE7DFD3), Color(0xFFD5C8B7), Color(0xFFC1B4A2)];
        orbA = const Color(0xFFFFF4DC);
        orbB = const Color(0xFF0F7B6C);
      case CrmSpatialScene.noir:
        baseGradient = const [Color(0xFF0A0C12), Color(0xFF141826), Color(0xFF08090F)];
        orbA = const Color(0xFFF2683F);
        orbB = const Color(0xFF38BDF8);
      case CrmSpatialScene.atelier:
        baseGradient = const [Color(0xFFF7F2E8), Color(0xFFECE3D3), Color(0xFFDFD3BF)];
        orbA = const Color(0xFFD8A45E);
        orbB = const Color(0xFF28664B);
    }

    canvas.drawRect(
      rect,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: baseGradient,
        ).createShader(rect),
    );

    final c1 = Offset(size.width * 0.16, size.height * 0.14);
    final c2 = Offset(size.width * 0.88, size.height * 0.78);
    canvas.drawCircle(
      c1,
      size.longestSide * 0.52,
      Paint()
        ..shader = RadialGradient(
          colors: [orbA.withValues(alpha: tokens.spatialScene == CrmSpatialScene.noir ? 0.28 : 0.52), orbA.withValues(alpha: 0.0)],
        ).createShader(Rect.fromCircle(center: c1, radius: size.longestSide * 0.52)),
    );
    canvas.drawCircle(
      c2,
      size.longestSide * 0.50,
      Paint()
        ..shader = RadialGradient(
          colors: [orbB.withValues(alpha: tokens.spatialScene == CrmSpatialScene.noir ? 0.20 : 0.18), orbB.withValues(alpha: 0.0)],
        ).createShader(Rect.fromCircle(center: c2, radius: size.longestSide * 0.50)),
    );

    // Sutil haz arquitectónico diagonal
    final beam = Path()
      ..moveTo(size.width * 0.35, 0)
      ..lineTo(size.width * 0.72, 0)
      ..lineTo(size.width * 0.30, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(
      beam,
      Paint()
        ..color = (tokens.spatialScene == CrmSpatialScene.noir ? Colors.white : Colors.white)
            .withValues(alpha: tokens.spatialScene == CrmSpatialScene.noir ? 0.04 : 0.22),
    );
  }

  @override
  bool shouldRepaint(covariant _AmbientPainter oldDelegate) {
    return oldDelegate.tokens != tokens ||
        oldDelegate.t != t ||
        oldDelegate.pointer != pointer;
  }
}
