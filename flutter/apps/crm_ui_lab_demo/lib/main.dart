import 'package:crm_ui_lab_kit/crm_ui_lab_kit.dart';
import 'package:flutter/material.dart';
import 'data/repositories/lab_repository.dart';
import 'ui/view_models/lab_view_model.dart';
import 'ui/views/lab_shell_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const CrmUiLabDemoApp());
}

class CrmUiLabDemoApp extends StatefulWidget {
  const CrmUiLabDemoApp({super.key});

  @override
  State<CrmUiLabDemoApp> createState() => _CrmUiLabDemoAppState();
}

class _CrmUiLabDemoAppState extends State<CrmUiLabDemoApp> with WidgetsBindingObserver {
  late final LabViewModel _viewModel;

  @override
  void initState() {
    super.initState();
    _viewModel = LabViewModel(repository: LabRepository());
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  Future<bool> didPushRouteInformation(RouteInformation routeInformation) async {
    _viewModel.applyRouteUri(routeInformation.uri);
    return true;
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _viewModel.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _viewModel,
      builder: (context, _) {
        return MaterialApp(
          title: 'CRM UI Lab — Flutter',
          debugShowCheckedModeBanner: false,
          theme: CrmTheme.fromTokens(_viewModel.tokens),
          onGenerateInitialRoutes: (initialRoute) {
            _viewModel.applyRouteString(initialRoute);
            return [
              MaterialPageRoute<void>(
                builder: (_) => LabShellScreen(viewModel: _viewModel),
              ),
            ];
          },
          onGenerateRoute: (settings) {
            if (settings.name != null) {
              _viewModel.applyRouteString(settings.name!);
            }
            return MaterialPageRoute<void>(
              builder: (_) => LabShellScreen(viewModel: _viewModel),
            );
          },
        );
      },
    );
  }
}
