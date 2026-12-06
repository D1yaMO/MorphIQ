/* eslint-disable react-refresh/only-export-components */
import { useStored } from '../hooks/useStored.js'
import { useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { transactions, today } from '../data/activeTransactions.js'
const colors = ['#5b4bdb', '#f59e0b', '#ef4444', '#10b981']

const yesterday = () => {
  const d = new Date(`${today}T12:00:00`)
  d.setDate(d.getDate() - 1)
  return d.toLocaleDateString('en-CA')
}

export function useTransactions({ timeframe }) {
  
    const [rows, setRows] = useStored(`rows-${today}`, transactions, sessionStorage)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Failed')
  const [date, setDate] = useState(timeframe === 'yesterday' ? yesterday() : today)
  const [selectedId, setSelectedId] = useState(null)
  const dayRows = rows.filter((r) => r.date === date)
  const failed = dayRows.filter((r) => r.status === 'Failed')
  const selected = rows.find((r) => r.id === selectedId)
  const resolve = () =>
    setRows(rows.map((r) => (r.id === selectedId ? { ...r, status: 'Resolved', logs: [...r.logs, 'Marked resolved'] } : r)))
  return { search, setSearch, status, setStatus, date, setDate, selected, selectedId, setSelectedId, dayRows, failed, resolve }
}

export function FailedSummary({ data }) {
  const { failed, dayRows } = data
  return (
    <div className="stats">
      <div>Failed payments<strong>{failed.length}</strong></div>
      <div>Failure rate<strong>{dayRows.length ? ((failed.length / dayRows.length) * 100).toFixed(1) : 0}%</strong></div>
      <div>Amount at risk<strong>₹{failed.reduce((s, r) => s + r.amount, 0).toLocaleString('en-IN')}</strong></div>
    </div>
  )
}

export function TransactionTable({ data }) {
  const { search, setSearch, status, setStatus, date, setDate, dayRows, selectedId, setSelectedId } = data
  const visible = dayRows.filter(
    (r) => (status === 'All' || r.status === status) && r.id.toLowerCase().includes(search.trim().toLowerCase())
  )
  return (
    <>
           <div className="filters">
        <input placeholder="Search ID" aria-label="Search ID" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label>Status{' '}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['All', 'Failed', 'Success', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Date{' '}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className={r.id === selectedId ? 'selected' : ''}>
                <td><button className="link" onClick={() => setSelectedId(r.id)}>{r.id}</button></td>
                <td>{r.customer}</td><td>₹{r.amount}</td><td><span className={`tag ${r.status}`}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <p>No matching transactions.</p>}
      </div>
    </>
  )
}

export function FailureReasons({ data }) {
  const counts = data.failed.reduce((acc, r) => ({ ...acc, [r.reason]: (acc[r.reason] || 0) + 1 }), {})
  const chart = Object.entries(counts).map(([name, value]) => ({ name, value }))
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={chart} dataKey="value" nameKey="name" outerRadius={80}>
          {chart.map((d, i) => <Cell key={d.name} fill={colors[i % 4]} />)}
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function EventLogs({ data }) {
  const { selected } = data
  if (!selected) return <p>Click a transaction ID.</p>
  return (
    <>
      <p><b>{selected.id}</b> · {selected.status} · {selected.reason || 'No failure'}</p>
      <ul className="list">{selected.logs.map((l) => <li key={l}>{l}</li>)}</ul>
    </>
  )
}

export function Resolution({ data }) {
  const { selected, resolve } = data
  if (!selected) return <p>Select a transaction to resolve it.</p>
  return (
    <>
      <p>{selected.id}: {selected.status}</p>
      <button className="btn" disabled={selected.status !== 'Failed'} onClick={resolve}>Mark resolved</button>
    </>
  )
}