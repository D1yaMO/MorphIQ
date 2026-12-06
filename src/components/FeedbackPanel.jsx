import { useState } from 'react'
import { registry } from '../engines/componentRegistry.js'
import { load, save } from '../utils/storage.js'

export default function FeedbackPanel({ plan, onTop, onReset }) {
  const [vote, setVote] = useState(() => load(`vote-${plan.intent}`, null))
  const [message, setMessage] = useState('')
  const choose = (v) => {
    setVote(v)
    setMessage('')
    save(`vote-${plan.intent}`, v)
  }

  const pick = (id) => {
    onTop(id)
    setMessage(
      `${registry[id].title} is now first.` +
        (plan.urgent ? ' This is not saved for urgent tasks.' : ' I will remember this.')
    )
  }

  return (
    <section className="card feedback">
      <h3>Was this workspace helpful?</h3>
      <div className="filters">
        <button className="btn" aria-pressed={vote === 'up'} onClick={() => choose('up')}>👍 Helpful</button>
        <button className="btn" aria-pressed={vote === 'down'} onClick={() => choose('down')}>👎 Not helpful</button>
        <button className="btn" onClick={() => { onReset(); setMessage('Layout reset.') }}>Reset layout</button>
      </div>
      {vote === 'up' && <p>Thanks. Your feedback is saved.</p>}
      {vote === 'down' && (
        <>
          <p>What do you need first?</p>
          <div className="chips">
            {plan.components.map((id) => (
              <button className="chip" key={id} onClick={() => pick(id)}>{registry[id].title}</button>
            ))}
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  )
}