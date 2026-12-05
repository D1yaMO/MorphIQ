import { useState } from 'react'

const suggestions = [
  "Investigate today's failed transactions",
  "Prepare a sales performance report for this month",
  "Check system health and identify performance problems",
]

export default function IntentInput({ onSubmit }) {
  const [text, setText] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (text.trim()) onSubmit(text.trim())
  }

  return (
    <section className="card">
      <form onSubmit={submit} className="intent-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What would you like to accomplish today?"
          aria-label="Your objective"
        />
        <button type="submit">Transform workspace →</button>
      </form>
      <div className="chips">
        {suggestions.map((s) => (
          <button key={s} className="chip" onClick={() => { setText(s); onSubmit(s) }}>
            {s}
          </button>
        ))}
      </div>
    </section>
  )
}