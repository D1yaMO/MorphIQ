import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { transactions, today } from '../data/activeTransactions.js'
import { sales as sample } from '../data/sales.js'
import { uploaded } from '../utils/dataSource.js'
const sales = uploaded('sales') ?? sample
import { servers, alerts } from '../data/monitoring.js'
import { load } from '../utils/storage.js'

const tasks = [
  ['💳', 'Fix payments', 'See what failed and why', "Investigate today's failed transactions"],
  ['📈', 'Review sales', 'Revenue, products and export', 'Prepare a sales report for this month'],
  ['🩺', 'Check systems', 'Alerts and server health', 'Check server health and performance'],
]

const revenue = [...new Set(sales.map((s) => s.month))].map((month) => ({
  month,
  revenue: sales.filter((s) => s.month === month).reduce((total, s) => total + s.revenue, 0),
}))

export default function Overview({ onPick }) {
  const rows = load(`rows-${today}`, transactions, sessionStorage)
  const failed = rows.filter((r) => r.date === today && r.status === 'Failed')
  const open = load('alerts', alerts.map((a) => ({ ...a, state: 'Open' })), sessionStorage).filter((a) => a.state !== 'Resolved')

  return (
    <>
      <ol className="how">
        <li><b>1. Say your goal</b>Type it, or pick a card below.</li>
        <li><b>2. The screen rearranges</b>The most useful sections come first.</li>
        <li><b>3. Finish the task</b>Follow the highlighted step.</li>
      </ol>
      <div className="tasks">
        {tasks.map(([icon, title, info, query]) => (
          <button className="task" key={title} onClick={() => onPick(query)}>
            <span>{icon}</span><b>{title}</b>{info}
          </button>
        ))}
      </div>
      <div className="workspace">
        <section className="card widget wide">
          <h3>Monthly revenue</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenue}>
              <XAxis dataKey="month" /><Tooltip /><Bar dataKey="revenue" fill="#6d4aff" radius={8} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="card widget">
          <h3>Needs attention</h3>
          {open.map((a) => (
            <p className="row" key={a.id}><span className={`tag ${a.severity}`}>{a.severity}</span> {a.title}</p>
          ))}
          {!open.length && <p>All alerts are resolved.</p>}
        </section>
        <section className="card widget">
          <h3>System health</h3>
          {servers.map((s) => (
            <p className="row" key={s.name}><span className={`tag ${s.status}`}>{s.status}</span> {s.name}</p>
          ))}
        </section>
        <section className="card widget wide">
                    <h3>Recent failed payments ({failed.length} on {today})</h3>
          {failed.slice(0, 4).map((r) => (
            <p className="row" key={r.id}>{r.id} · {r.customer} · ₹{r.amount} · {r.reason}</p>
          ))}
        </section>
      </div>
    </>
  )
}