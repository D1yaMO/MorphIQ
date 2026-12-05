import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import IntentInput from './components/IntentInput.jsx'
import WidgetRenderer from './components/WidgetRenderer.jsx'
import { detectIntent } from './engines/intentEngine.js'
import { buildPlan, defaultOrder } from './engines/layoutEngine.js'
import { useStored } from './hooks/useStored.js'
import { save } from './utils/storage.js'

export default function App() {
  const [plan, setPlan] = useState(null)
  const [result, setResult] = useState(null)
  const [run, setRun] = useState(0)
  const [history, setHistory] = useStored('history', [])
  const [large, setLarge] = useStored('large', false)
  const [calm, setCalm] = useStored('calm', false)

  useEffect(() => {
    document.documentElement.classList.toggle('large', large)
    document.documentElement.classList.toggle('calm', calm)
  }, [large, calm])

  const show = (intent, context) => {
    setPlan(buildPlan(intent, context))
    setRun((n) => n + 1)
  }

  const handleObjective = (text) => {
    const detected = detectIntent(text)
    setResult(detected)
    show(detected.intent, detected)
    if (detected.intent) setHistory([text, ...history.filter((t) => t !== text)].slice(0, 5))
  }

  const selectView = (name) => {
    setResult(null)
    show(name)
  }

  const move = (index, step) => {
    const components = [...plan.components]
    ;[components[index], components[index + step]] = [components[index + step], components[index]]
    setPlan({ ...plan, components })
    if (!plan.urgent) save(`order-${plan.intent}`, components)
  }

  const reset = () => {
    save(`order-${plan.intent}`, null)
    setPlan({ ...plan, components: defaultOrder(plan.intent, plan.urgent) })
  }

  return (
    <div className="app">
      <Sidebar active={plan?.intent || 'Overview'} onSelect={selectView} plan={plan} />
      <main className="main">
        <Header />
        <div className="chips">
          <button className="chip" aria-pressed={large} onClick={() => setLarge(!large)}>Larger text</button>
          <button className="chip" aria-pressed={calm} onClick={() => setCalm(!calm)}>Reduce motion</button>
        </div>
        <IntentInput onSubmit={handleObjective} />

        {history.length > 0 && (
          <div className="chips" aria-label="Recent tasks">
            <span>Recent:</span>
            {history.map((t) => (
              <button className="chip" key={t} onClick={() => handleObjective(t)}>{t}</button>
            ))}
          </div>
        )}

        {result && !result.intent && (
          <section className="card" role="alert">
            <h2>Can you clarify?</h2>
            <p>Mention transactions, sales or system health.</p>
          </section>
        )}
        {result?.intent && (
          <p>
            Matched: {result.keywords.join(', ')} · Timeframe: {result.timeframe} · Match score:{' '}
            {Math.round(result.confidence * 100)}%
          </p>
        )}

        {plan ? (
          <WidgetRenderer key={run} plan={plan} onMove={move} onReset={reset} />
        ) : (
          <div className="stats">
            <div className="card">Transactions<strong>40</strong>demo records</div>
            <div className="card">Sales<strong>6</strong>months of data</div>
            <div className="card">Monitoring<strong>3</strong>servers</div>
          </div>
        )}
      </main>
    </div>
  )
}