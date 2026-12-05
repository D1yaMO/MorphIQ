import { registry, hooks } from '../engines/componentRegistry.js'
import { getPriorities } from '../engines/priorityEngine.js'
import FeedbackPanel from './FeedbackPanel.jsx'

export default function WidgetRenderer({ plan, onMove, onReset }) {
  const useData = hooks[plan.intent]
  const data = useData(plan)
  const scores = Object.fromEntries(getPriorities(plan.intent, plan.urgent).map((c) => [c.id, c.score]))
  const last = plan.components.length - 1

  return (
    <>
      <div>
        <h2>{plan.heading} {plan.urgent && <span className="badge urgent">Urgent</span>}</h2>
        <p>{plan.steps.join(' → ')}</p>
      </div>
      <div className="workspace">
        {plan.components.map((id, i) => {
          const { component: Widget, title, wide } = registry[id]
          return (
            <section key={id} id={`widget-${id}`} className={wide ? 'card widget wide' : 'card widget'}>
              <div className="widget-head">
                <h3>{title} <small>priority {scores[id]}</small></h3>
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
      <FeedbackPanel intent={plan.intent} onReset={onReset} />
    </>
  )
}