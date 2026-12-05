/* eslint-disable react-refresh/only-export-components */
import { useStored } from '../hooks/useStored.js'
import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { servers, trend, alerts, errorLogs } from '../data/monitoring.js'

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
  const [name, setName] = useState('Server 01')
  const server = servers.find((s) => s.name === name)
  // Simulated history, scaled to each server's current values
  const points = trend.map((t) => ({
    time: t.time,
    cpu: Math.round((t.cpu * server.cpu) / 85),
    memory: Math.round((t.memory * server.memory) / 72),
    response: Math.round((t.response * server.responseTime) / 450),
  }))

  return (
    <>
      <div className="filters">
        <label>Server{' '}
          <select value={name} onChange={(e) => setName(e.target.value)}>
            {servers.map((s) => <option key={s.name}>{s.name}</option>)}
          </select>
        </label>
      </div>
      {[['CPU and memory %', ['cpu', 'memory']], ['API response time (ms)', ['response']]].map(([title, keys]) => (
        <div key={title}>
          <p>{name}: {title}</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={points}>
              <XAxis dataKey="time" /><YAxis /><Tooltip /><Legend />
              {keys.map((k) => <Line key={k} dataKey={k} stroke={k === 'memory' ? '#10b981' : '#5b4bdb'} />)}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ))}
    </>
  )
}

export function ErrorLogs() {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Time</th><th>Server</th><th>Code</th><th>Message</th></tr></thead>
        <tbody>
          {errorLogs.map((l) => (
            <tr key={l.time}><td>{l.time}</td><td>{l.server}</td><td>{l.code}</td><td>{l.message}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}