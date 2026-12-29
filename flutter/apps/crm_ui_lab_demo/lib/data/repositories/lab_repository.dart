import '../../domain/models/lab_models.dart';

/// Repositorio en memoria (100% offline-capable) con datos CRM de demostración.
class LabRepository {
  List<LedgerEntry> loadLedger() => const [
        LedgerEntry(
          id: 'tx1',
          title: 'Renovación SaaS Anual',
          account: 'Banco Meridiano',
          dateLabel: 'Hoy · 10:15',
          amount: 24800,
          isIncome: true,
          status: 'Liquidado',
        ),
        LedgerEntry(
          id: 'tx2',
          title: 'Infraestructura Cloud Q4',
          account: 'NordCloud Ops',
          dateLabel: 'Hoy · 08:40',
          amount: 4120,
          isIncome: false,
          status: 'Pagado',
        ),
        LedgerEntry(
          id: 'tx3',
          title: 'Anticipo Migración',
          account: 'Grupo Andino',
          dateLabel: 'Ayer · 17:30',
          amount: 16500,
          isIncome: true,
          status: 'Pendiente',
        ),
        LedgerEntry(
          id: 'tx4',
          title: 'Licencias Diseño Equipo',
          account: 'Studio Suite',
          dateLabel: 'Ayer · 11:05',
          amount: 1290,
          isIncome: false,
          status: 'Liquidado',
        ),
      ];

  List<InvoiceItem> loadInvoices() => [
        InvoiceItem(number: 'INV-2026-401', client: 'Grupo Andino', dueDate: '30 Dic', amount: 18400, paid: false),
        InvoiceItem(number: 'INV-2026-402', client: 'Solaris Tech', dueDate: '05 Ene', amount: 12900, paid: true),
        InvoiceItem(number: 'INV-2026-403', client: 'Vantage Aero', dueDate: '12 Ene', amount: 24500, paid: false),
        InvoiceItem(number: 'INV-2026-404', client: 'Banco Meridiano', dueDate: '18 Ene', amount: 31000, paid: true),
      ];
}
