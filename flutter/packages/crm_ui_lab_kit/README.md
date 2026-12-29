# CRM UI Lab Kit (Flutter)

Paquete reutilizable de diseño e interfaz para Flutter con **0 dependencias externas** (solo Flutter SDK), listo para importar en cualquier aplicación móvil, web o de escritorio.

## Incluye
- **9 Skins oficiales auditados con WCAG 2.2 AA + APCA Lc**: `twenty-light`, `linear-dark`, `espresso-mono`, `graphite-lime`, `vertix-glass`, `refract-dark`, `limora-olive`, `folio-paper` y `crm-v2-volt`.
- **6 motores de fondo ambiental (`CrmAmbientStage`)**: `mesh`, `aurora`, `image`, `dither` (Bayer 4×4), `dots` (matriz interactiva) y `spatial` (`sunlit`, `noir`, `atelier`).
- **Cristal espacial multinivel (`CrmGlassSurface` y `CrmGlassSidebar`)** con degradación sólida automática cuando `glassCards == false`.
- **43 controles CRM interactivos (`#01`–`#43`, Grupos A–H)**, incluyendo tarjetas **Post-it**, tablero de **Corcho con chinchetas 3D**, **Block Legal Amarillo** (todos aislados del tema oscuro) y el planificador completo **CRM Schedule** (`Día · Horas`, `Semana`, `Mes`).
- **`CrmCatalogRegistry`**: registro de los 43 controles con snippets Dart listos para copiar y pegar.

## Uso rápido en otra app Flutter

Agrega en tu `pubspec.yaml`:

```yaml
dependencies:
  crm_ui_lab_kit:
    path: ../ruta/a/flutter/packages/crm_ui_lab_kit
```

Envuelve tu `MaterialApp`:

```dart
import 'package:flutter/material.dart';
import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';

class MiAppCrm extends StatelessWidget {
  const MiAppCrm({super.key});

  @override
  Widget build(BuildContext context) {
    final tokens = CrmPresets.vertixGlass;
    return MaterialApp(
      theme: CrmTheme.fromTokens(tokens),
      home: CrmAmbientStage(
        tokens: tokens,
        child: Scaffold(
          backgroundColor: Colors.transparent,
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: const [
              CrmCorporateCard3D(),
              SizedBox(height: 16),
              CrmTapedStickyNotesBoard(),
              SizedBox(height: 16),
              CrmSchedulePlanner(),
            ],
          ),
        ),
      ),
    );
  }
}
```
