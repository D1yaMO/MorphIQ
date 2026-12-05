import { useState } from 'react'
import { load, save } from '../utils/storage.js'

export default function FeedbackPanel({ intent, onReset }) {
  const [vote, setVote] = useState(() => load(`vote-${intent}`, null))
  const choose = (v) => {
    setVote(v)
    save(`vote-${intent}`, v)
  }

  return (
    <section className="card">
      <h3>Was this workspace helpful?</h3>
      <div className="filters">
        <button className="btn" aria-pressed={vote === 'up'} onClick={() => choose('up')}>👍 Helpful</button>
        <button className="btn" aria-pressed={vote === 'down'} onClick={() => choose('down')}>👎 Not helpful</button>
        <button className="btn" onClick={onReset}>Reset layout</button>
      </div>
      {vote === 'up' && <p>Thanks. Your feedback is saved.</p>}
      {vote === 'down' && <p>Use the ↑ and ↓ buttons on each section to arrange it your way.</p>}
    </section>
  )
}