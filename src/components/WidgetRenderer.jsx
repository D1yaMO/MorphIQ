import { useState } from 'react'
import { registry, hooks } from '../engines/componentRegistry.js'
import FeedbackPanel from './FeedbackPanel.jsx'

const why = {
  failedSummary: 'Shows how big the problem is.',
  transactionTable: 'Find the payment you need to check.',
  failureReasons: 'Shows the most common causes.',
  eventLogs: 'Shows what happened, step by step.',
  resolution: 'Close the issue once checked.',
  revenueSummary: 'Your headline numbers.',
  revenueTrend: 'Shows whether sales are rising or falling.',
  productBreakdown: 'Shows which products earn most.',
    productTable: 'Ranks your products by revenue.',
  exportReport: 'Share your results.',
  activeAlerts: 'Problems that need attention.',
  serverHealth: 'Shows which server is struggling.',
  errorDetails: 'Explains the selected alert.',
    errorLogs: 'Recent errors from your servers.',
  performanceTrends: 'Shows how things changed over time.',
}

function currentStep(intent, selected) {
  if (intent === 'Transactions') {
    if (!selected) return 1
    return { Failed: 3, Resolved: 4 }[selected.status] ?? 2
  }
  if (intent === 'Monitoring') {
    if (!selected) return 0
    return { Open: 2, Acknowledged: 3, Resolved: 4 }[selected.state]
  }
  return -1
}

export default function WidgetRenderer({ plan, onMove, onTop, onReset }) {
    const [showAll, setShowAll] = useState(false)
    const useData = hooks[plan.intent]
  const data = useData(plan)
  const step = currentStep(plan.intent, data.selected)
  const last = plan.components.length - 1

  return (
    <>
      <div>
        <h2>{plan.heading} {plan.urgent && <span className="badge urgent">Urgent</span>}</h2>
        <div className="chips">
          {plan.steps.map((s, i) => (
            <span key={s} className={i === step ? 'step now' : 'step'}>{i < step ? '✓' : i + 1} {s}</span>
          ))}
        </div>
      </div>
        <div className={showAll ? 'workspace compactable all' : 'workspace compactable'}>
        {plan.components.map((id, i) => {
          const { component: Widget, title, wide } = registry[id]
          return (
            <section key={id} id={`widget-${id}`} className={wide ? 'card widget wide' : 'card widget'}>
              <div className="widget-head">
                <div>
                  <h3>{title}</h3>
                  <details><summary>Why am I seeing this?</summary>{why[id]}</details>
                </div>
                <span>
                  <button className="move" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label={`Move ${title} up`}>↑</button>
                  <button className="move" disabled={i === last} onClick={() => onMove(i, 1)} aria-label={`Move ${title} down`}>↓</button>
                </span>
              </div>
              <Widget data={data} />
            </section>
          )
        })}
      </div>
            {plan.components.length > 3 && (
        <button className="btn more" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show fewer sections' : `Show ${plan.components.length - 3} more sections`}
        </button>
      )}
      <FeedbackPanel plan={plan} onTop={onTop} onReset={onReset} />
    </>
  )
}