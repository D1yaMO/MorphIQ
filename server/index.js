import express from 'express'
import { db } from './db.js'

// Approved component ids per workspace (same ids as the frontend registry)
const components = {
  Transactions: ['failedSummary', 'transactionTable', 'failureReasons', 'eventLogs', 'resolution'],
  Sales: ['revenueSummary', 'revenueTrend', 'productBreakdown', 'productTable', 'exportReport'],
  Monitoring: ['activeAlerts', 'serverHealth', 'errorDetails', 'errorLogs', 'performanceTrends'],
}

const app = express()
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM history').get()
  res.json({ ok: true, history: n })
})

// Every other route needs a browser id (not a login)
app.use('/api', (req, res, next) => {
  const id = req.get('x-client-id') ?? ''
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(id)) return res.status(400).json({ error: 'Missing or invalid client id' })
  req.client = id
  next()
})

app.get('/api/state', (req, res) => {
  const history = db.prepare('SELECT text FROM history WHERE client = ? ORDER BY position')
    .all(req.client).map((r) => r.text)
  const layouts = {}
  for (const r of db.prepare('SELECT intent, components FROM layouts WHERE client = ?').all(req.client)) {
    layouts[r.intent] = JSON.parse(r.components)
  }
  const votes = {}
  for (const r of db.prepare('SELECT intent, vote FROM feedback WHERE client = ?').all(req.client)) {
    votes[r.intent] = r.vote
  }
  res.json({ history, layouts, votes })
})

app.put('/api/history', (req, res) => {
  const items = req.body?.items
  const valid = Array.isArray(items) && items.length <= 5 &&
    items.every((t) => typeof t === 'string' && t.trim() && t.length <= 200)
  if (!valid) return res.status(400).json({ error: 'History must be up to 5 short texts' })
  db.prepare('DELETE FROM history WHERE client = ?').run(req.client)
  const insert = db.prepare('INSERT INTO history (client, position, text) VALUES (?, ?, ?)')
  items.forEach((t, i) => insert.run(req.client, i, t))
  res.json({ ok: true })
})

app.put('/api/layout/:intent', (req, res) => {
  const { intent } = req.params
  if (!Object.hasOwn(components, intent)) return res.status(404).json({ error: 'Unknown workspace' })
  const list = req.body?.components
  if (list === null) {
    db.prepare('DELETE FROM layouts WHERE client = ? AND intent = ?').run(req.client, intent)
    return res.json({ ok: true })
  }
  const valid = Array.isArray(list) && list.length > 0 && new Set(list).size === list.length &&
    list.every((id) => components[intent].includes(id))
  if (!valid) return res.status(400).json({ error: 'Layout has unknown or repeated sections' })
  db.prepare('INSERT OR REPLACE INTO layouts (client, intent, components) VALUES (?, ?, ?)')
    .run(req.client, intent, JSON.stringify(list))
  res.json({ ok: true })
})

app.put('/api/feedback/:intent', (req, res) => {
  const { intent } = req.params
  if (!Object.hasOwn(components, intent)) return res.status(404).json({ error: 'Unknown workspace' })
  const vote = req.body?.vote
  if (vote === null) {
    db.prepare('DELETE FROM feedback WHERE client = ? AND intent = ?').run(req.client, intent)
    return res.json({ ok: true })
  }
  if (vote !== 'up' && vote !== 'down') return res.status(400).json({ error: 'Vote must be up or down' })
  db.prepare('INSERT OR REPLACE INTO feedback (client, intent, vote) VALUES (?, ?, ?)')
    .run(req.client, intent, vote)
  res.json({ ok: true })
})

app.delete('/api/state', (req, res) => {
  for (const table of ['history', 'layouts', 'feedback']) {
    db.prepare(`DELETE FROM ${table} WHERE client = ?`).run(req.client)
  }
  res.json({ ok: true })
})

// Bad JSON or oversized body
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  res.status(err.status === 413 ? 413 : 400).json({ error: 'Invalid request' })
})

app.listen(3001, () => console.log('MorphIQ server on http://localhost:3001'))