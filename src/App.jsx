import { useEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Header from './components/Header.jsx'
import IntentInput from './components/IntentInput.jsx'
import WidgetRenderer from './components/WidgetRenderer.jsx'
import { detectIntent } from './engines/intentEngine.js'
import { buildPlan, defaultOrder } from './engines/layoutEngine.js'
import { useStored } from './hooks/useStored.js'
import { save } from './utils/storage.js'
import Overview from './components/Overview.jsx'
import { loadModel, classify } from './engines/aiIntent.js'




export default function App() {
  const [plan, setPlan] = useState(null)
  const [result, setResult] = useState(null)
  const [run, setRun] = useState(0)
  const [history, setHistory] = useStored('history', [])
  const [large, setLarge] = useStored('large', false)
  const [calm, setCalm] = useStored('calm', false)
  const [theme, setTheme] = useStored('theme', 'light')
  const space = plan?.intent || 'Home'
    const latest = useRef(0)
  const [model, setModel] = useState('loading')

  useEffect(() => {
    loadModel().then(() => setModel('ready'), () => setModel('unavailable'))
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('large', large)
    root.classList.toggle('calm', calm)
    root.dataset.theme = theme
    root.dataset.space = space
  }, [large, calm, theme, space])

  const show = (intent, context) => {
    setPlan(buildPlan(intent, context))
    setRun((n) => n + 1)
  }

    const handleObjective = async (text) => {
    const request = ++latest.current
    const detected = { ...detectIntent(text), method: 'keywords' }
    if (model === 'ready') {
      try {
        const ai = await classify(text)
        if (ai.intent) Object.assign(detected, { intent: ai.intent, method: 'AI model' })
      } catch {
        // keep the keyword result
      }
    }
    if (request !== latest.current) return
    setResult(detected)
    show(detected.intent, detected)
    if (detected.intent) setHistory((h) => [text, ...h.filter((t) => t !== text)].slice(0, 5))
  }

  const selectView = (name) => {
      latest.current++
    setResult(null)
    show(name)
  }

  const move = (index, step) => {
    const components = [...plan.components]
    ;[components[index], components[index + step]] = [components[index + step], components[index]]
    setPlan({ ...plan, components })
    if (!plan.urgent) save(`order-${plan.intent}`, components)
  }
  const moveToTop = (id) => {
    const components = [id, ...plan.components.filter((c) => c !== id)]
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
        <Header space={space} theme={theme} onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
  large={large} onLarge={() => setLarge(!large)} calm={calm} onCalm={() => setCalm(!calm)} />
        <IntentInput onSubmit={handleObjective} />
        {model !== 'ready' && <small>AI model: {model === 'loading' ? 'loading…' : 'unavailable, using keywords'}</small>}
        
        {history.length > 0 && (
  <div className="chips">
    <span>Recent:</span>
    {history.map((t) => (
      <button className="chip" key={t} onClick={() => handleObjective(t)}>↺ {t}</button>
    ))}
    <button className="link" onClick={() => setHistory([])}>Clear</button>
  </div>
)}
        

        {result && !result.intent && (
          <section className="card" role="alert">
            <h2>Can you clarify?</h2>
            <p>Mention transactions, sales or system health.</p>
          </section>
        )}
        {result?.intent && (
          <p>I understood: <b>{result.intent}</b> (using {result.method})</p>
        )}

        {plan ? (
          <WidgetRenderer key={run} plan={plan} onMove={move} onTop={moveToTop} onReset={reset} />
        ) : (
          <Overview onPick={handleObjective} />
        )}
      </main>
    </div>
  )
}