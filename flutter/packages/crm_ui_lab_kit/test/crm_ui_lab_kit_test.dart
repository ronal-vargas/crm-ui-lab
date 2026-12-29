import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('All 9 official skins pass WCAG 2.2 AA contrast audit (72 pairs)', () {
    expect(CrmPresets.all.length, 9);
    var checkedPairs = 0;

    for (final skin in CrmPresets.all) {
      final results = CrmContrast.audit(skin);
      expect(results.length, 8);
      for (final r in results) {
        checkedPairs++;
        expect(
          r.passesAa,
          isTrue,
          reason: '${skin.slug} -> ${r.name} failed (${r.ratio.toStringAsFixed(2)}:1 < ${r.minRatio})',
        );
      }
    }
    expect(checkedPairs, 72);
  });

  test('Catalog registry exposes all 43 numbered controls across A-H', () {
    expect(CrmCatalogRegistry.items.length, 43);
    expect(CrmCatalogRegistry.items.first.number, '01');
    expect(CrmCatalogRegistry.items.last.number, '43');
    expect(CrmPresets.bySlug('crm-v2-volt').id, CrmSkinId.crmV2Volt);
    expect(CrmPresets.bySlug('vertix-glass').glassCards, isTrue);
  });

  testWidgets('Key controls render cleanly at mobile 390dp without overflow', (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    final tokens = CrmPresets.crmV2Volt.copyWith(densityScale: 0.78);
    await tester.pumpWidget(
      MaterialApp(
        theme: CrmTheme.fromTokens(tokens),
        home: CrmAmbientStage(
          tokens: tokens,
          animate: false,
          child: const Scaffold(
            backgroundColor: Colors.transparent,
            body: SingleChildScrollView(
              padding: EdgeInsets.all(14),
              child: Column(
                children: [
                  CrmLateValidationField(),
                  SizedBox(height: 12),
                  CrmCorporateCard3D(),
                  SizedBox(height: 12),
                  CrmTapedStickyNotesBoard(),
                  SizedBox(height: 12),
                  CrmPinnedCorkIndexCards(),
                  SizedBox(height: 12),
                  CrmLegalPadTaskSheet(),
                  SizedBox(height: 12),
                  CrmSchedulePlanner(),
                ],
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('CRM CORP'), findsOneWidget);
    expect(find.text('3 tratos por cerrar'), findsOneWidget);
    expect(find.text('LEGAL PAD · TAREAS CRM'), findsOneWidget);
    expect(find.text('Agendar cita o recordatorio'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
