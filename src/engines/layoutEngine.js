import { registry } from './componentRegistry.js'
import { getPriorities } from './priorityEngine.js'
import { load } from '../utils/storage.js'

const meta = {
  Transactions: { heading: 'Transaction investigation', steps: ['Filter', 'Select', 'Inspect', 'Resolve'] },
  Sales: { heading: 'Sales performance report', steps: ['Choose period', 'Review', 'Generate', 'Export'] },
  Monitoring: { heading: 'System health monitoring', steps: ['Review alerts', 'Inspect', 'Acknowledge', 'Resolve'] },
}

export const defaultOrder = (intent, urgent) => getPriorities(intent, urgent).map((c) => c.id)

export function buildPlan(intent, { urgent = false, timeframe = 'not specified' } = {}) {
  if (!meta[intent]) return null
  let components = defaultOrder(intent, urgent)
  const saved = load(`order-${intent}`, null)
  // Urgent requests override the saved layout
  if (!urgent && Array.isArray(saved)) {
    components = [...new Set([...saved.filter((id) => components.includes(id)), ...components])]
  }
  return validatePlan({ intent, urgent, timeframe, ...meta[intent], components })
}

export function validatePlan(plan) {
  const components = plan.components.filter((id) => registry[id]?.intent === plan.intent)
  return components.length ? { ...plan, components } : null
}