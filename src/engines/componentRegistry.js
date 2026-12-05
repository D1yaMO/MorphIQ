import * as T from '../widgets/transactionWidgets.jsx'
import * as S from '../widgets/salesWidgets.jsx'
import * as M from '../widgets/monitoringWidgets.jsx'

const item = (intent, title, priority, component, options = {}) => ({ intent, title, priority, component, ...options })

export const registry = {
  failedSummary: item('Transactions', 'Failed payment summary', 100, T.FailedSummary, { wide: true }),
  transactionTable: item('Transactions', 'Failed transactions', 98, T.TransactionTable, { wide: true }),
  failureReasons: item('Transactions', 'Failure reasons', 95, T.FailureReasons),
  eventLogs: item('Transactions', 'Event logs', 90, T.EventLogs),
  resolution: item('Transactions', 'Resolution actions', 85, T.Resolution, { urgentBoost: 20 }),

  revenueSummary: item('Sales', 'Revenue summary', 100, S.RevenueSummary, { wide: true }),
  revenueTrend: item('Sales', 'Revenue trend', 95, S.RevenueTrend, { wide: true }),
  productBreakdown: item('Sales', 'Product breakdown', 90, S.ProductBreakdown),
    productTable: item('Sales', 'Product performance', 85, S.ProductTable, { wide: true }),
  exportReport: item('Sales', 'Report and export', 80, S.ExportReport),

  activeAlerts: item('Monitoring', 'Active alerts', 100, M.ActiveAlerts, { urgentBoost: 20 }),
  serverHealth: item('Monitoring', 'Server health', 95, M.ServerHealth, { wide: true }),
  errorDetails: item('Monitoring', 'Error details', 90, M.ErrorDetails, { urgentBoost: 20 }),
    errorLogs: item('Monitoring', 'Error logs', 88, M.ErrorLogs, { wide: true, urgentBoost: 20 }),
  performanceTrends: item('Monitoring', 'Performance trends', 85, M.PerformanceTrends, { wide: true }),
}

export const hooks = { Transactions: T.useTransactions, Sales: S.useSales, Monitoring: M.useMonitoring }