import { Moon, Sun } from 'lucide-react'
import Illustration from './Illustration.jsx'
import { clearAll } from '../utils/storage.js'
import { uploaded } from '../utils/dataSource.js'
import DataPanel from './DataPanel.jsx'

const text = {
  Home: ['Hi there 👋', 'Tell me what you want to do, and I will arrange the screen for it.'],
  Transactions: ['Let’s find those payments', 'Pick a transaction to see why it failed.'],
  Sales: ['Your sales story', 'Choose a period, review it and export.'],
  Monitoring: ['System check-up', 'Open an alert to see what needs attention.'],
}

export default function Header({ space, theme, onTheme, large, onLarge, calm, onCalm }) {
  const [title, subtitle] = text[space]
  const home = space === 'Home'
    const own = { Sales: uploaded('sales'), Transactions: uploaded('transactions') }
  const label = home
    ? (own.Sales || own.Transactions ? 'Your data + demo data' : 'Demo data')
    : (own[space] ? 'Your data' : 'Demo data')
  return (
    <header className={home ? 'hero' : 'hero compact'}>
      <div>
                <span className="badge">{label}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {home && <Illustration type={space} />}
            <div className="tools">
        <details className="menu" name="menu">
          <summary>Help</summary>
          <ol className="drop">
            <li><b>Say your goal.</b> Type it or pick a card.</li>
            <li><b>The screen rearranges.</b> Useful sections come first.</li>
            <li><b>Finish the task.</b> Follow the highlighted step.</li>
          </ol>
        </details>
        <DataPanel />
        <details className="menu" name="menu">
          <summary>Settings</summary>
          <div className="drop">
            <button className="chip" aria-pressed={large} onClick={onLarge}>Larger text</button>
            <button className="chip" aria-pressed={calm} onClick={onCalm}>Reduce motion</button>
            <button className="chip" onClick={() => {
              if (window.confirm('Erase your history, layouts, uploads and settings on this browser?')) {
                clearAll()
                window.location.reload()
              }
            }}>Clear my data</button>
          </div>
        </details>
        <button className="chip" onClick={onTheme} aria-label="Switch light or dark theme">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  )
}