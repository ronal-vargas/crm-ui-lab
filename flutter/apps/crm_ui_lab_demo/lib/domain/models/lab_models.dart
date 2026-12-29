enum LabTab { catalog, dashboard, studio }

enum DashboardSection { overview, activity, cards, invoices, schedule, reports, skins }

class LedgerEntry {
  const LedgerEntry({
    required this.id,
    required this.title,
    required this.account,
    required this.dateLabel,
    required this.amount,
    required this.isIncome,
    required this.status,
  });

  final String id;
  final String title;
  final String account;
  final String dateLabel;
  final double amount;
  final bool isIncome;
  final String status;
}

class InvoiceItem {
  InvoiceItem({
    required this.number,
    required this.client,
    required this.dueDate,
    required this.amount,
    required this.paid,
  });

  final String number;
  final String client;
  final String dueDate;
  final double amount;
  bool paid;
}
