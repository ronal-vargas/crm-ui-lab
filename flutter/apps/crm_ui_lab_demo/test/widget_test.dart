import 'package:crm_ui_lab_demo/main.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('Demo app renders on mobile 393x852 and switches tabs cleanly', (tester) async {
    tester.view.physicalSize = const Size(393, 852);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const CrmUiLabDemoApp());
    await tester.pump(const Duration(milliseconds: 200));

    expect(find.text('CRM UI Lab · 43 Controles'), findsOneWidget);

    await tester.tap(find.text('Dashboard'));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('Dashboard Espacial · 7 Vistas'), findsOneWidget);

    await tester.tap(find.text('Studio'));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('ThemeStudio · 9 Skins'), findsOneWidget);
    expect(find.text('Auditoría WCAG 2.2 AA + APCA Lc'), findsOneWidget);

    expect(tester.takeException(), isNull);
  });

  testWidgets('Demo app adapts to wide tablet/desktop layout (960x720)', (tester) async {
    tester.view.physicalSize = const Size(960, 720);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const CrmUiLabDemoApp());
    await tester.pump(const Duration(milliseconds: 300));

    expect(find.text('CRM UI Lab'), findsOneWidget);
    expect(find.text('Modo cristal'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
