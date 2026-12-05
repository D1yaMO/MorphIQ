import { useStored } from '../hooks/useStored.js'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { servers, trend, alerts } from '../data/monitoring.js'

export function useMonitoring() {
  const [items, setItems] = useStored(
    'alerts',
    alerts.map((a) => ({ ...a, state: 'Open' })),
    sessionStorage
  )
  const [selectedId, setSelectedId] = useState(null)
  const selected = items.find((a) => a.id === selectedId)
  const update = (state) =>
    setItems(items.map((a) => (a.id === selectedId ? { ...a, state } : a)))
  return { items, selected, setSelectedId, update }
}

export function ActiveAlerts({ data }) {
  const [severity, setSeverity] = useState('All')
  return (
    <>
      <div className="filters">
        <label>Severity{' '}
          <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
            {['All', 'Critical', 'Warning'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      {data.items.filter((a) => severity === 'All' || a.severity === severity).map((a) => (
        <button key={a.id} className="alert-row" onClick={() => data.setSelectedId(a.id)}>
          <span className={`tag ${a.severity}`}>{a.severity}</span>
          <b>{a.title}</b>
          <small>{a.state}</small>
        </button>
      ))}
    </>
  )
}

export function ServerHealth() {
  return (
    <div className="stats">
      {servers.map((s) => (
        <div key={s.name}>
          {s.name}<strong>{s.status}</strong>
          <p>CPU {s.cpu}% · Memory {s.memory}% · {s.responseTime} ms</p>
        </div>
      ))}
    </div>
  )
}

export function ErrorDetails({ data }) {
  const { selected, update } = data
  if (!selected) return <p>Click an alert.</p>
  return (
    <>
      <p><b>{selected.title}</b></p>
      <p>{selected.detail}</p>
      <p>Status: {selected.state}</p>
      <div className="filters">
        <button className="btn" disabled={selected.state !== 'Open'} onClick={() => update('Acknowledged')}>Acknowledge</button>
        <button className="btn" disabled={selected.state === 'Resolved'} onClick={() => update('Resolved')}>Mark resolved</button>
      </div>
    </>
  )
}

export function PerformanceTrends() {
  return [['CPU and memory %', ['cpu', 'memory']], ['API response time (ms)', ['response']]].map(([title, keys]) => (
    <div key={title}>
      <p>Server 01: {title}</p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={trend}>
          <XAxis dataKey="time" /><YAxis /><Tooltip /><Legend />
          {keys.map((k) => <Line key={k} dataKey={k} stroke={k === 'memory' ? '#10b981' : '#5b4bdb'} />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  ))
}