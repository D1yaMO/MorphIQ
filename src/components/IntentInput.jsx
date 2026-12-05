import { useState } from 'react'

export default function IntentInput({ onSubmit }) {
  const [text, setText] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (text.trim()) onSubmit(text.trim())
  }

  return (
    <form onSubmit={submit} className="intent-form">
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Your goal"
        placeholder="Try: why did payments fail today?" />
      <button type="submit">Transform workspace →</button>
    </form>
  )
}