/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { sales as sample } from '../data/sales.js'
import { uploaded } from '../utils/dataSource.js'
import { safeCell } from '../utils/csv.js'

const sales = uploaded('sales') ?? sample
const months = [...new Set(sales.map((r) => r.month))]

const money = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`
const sum = (rows, key) => rows.reduce((s, r) => s + r[key], 0)
const group = (rows, key) =>
  [...new Set(rows.map((r) => r[key]))].map((name) => ({ name, revenue: sum(rows.filter((r) => r[key] === name), 'revenue') }))

export function useSales({ timeframe }) {
  const [period, setPeriod] = useState(
    { 'this month': months.at(-1), 'last month': months.at(-2) }[timeframe] ?? 'All'
  )
    const [product, setProduct] = useState('All')
  const byProduct = sales.filter((r) => product === 'All' || r.product === product)
  const rows = byProduct.filter((r) => period === 'All' || r.month === period)
  return { period, setPeriod, product, setProduct, byProduct, rows }
}

export function RevenueSummary({ data }) {
  const { period, setPeriod, product, setProduct, rows } = data
  const revenue = sum(rows, 'revenue')
  const orders = sum(rows, 'orders')
  return (
    <>
            <div className="filters">
        <label>Period{' '}
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {['All', ...new Set(sales.map((r) => r.month))].map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <label>Product{' '}
          <select value={product} onChange={(e) => setProduct(e.target.value)}>
            {['All', ...new Set(sales.map((r) => r.product))].map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
      </div>
      <div className="stats">
        <div>Total revenue<strong>{money(revenue)}</strong></div>
        <div>Total orders<strong>{orders}</strong></div>
        <div>Average order value<strong>{money(orders ? revenue / orders : 0)}</strong></div>
      </div>
    </>
  )
}

export function RevenueTrend({ data }) {
  const [type, setType] = useState('Line')
  const Chart = type === 'Line' ? LineChart : BarChart
  return (
    <>
      <button className="btn" onClick={() => setType(type === 'Line' ? 'Bar' : 'Line')}>
        Switch to {type === 'Line' ? 'bar' : 'line'}
      </button>
      <ResponsiveContainer width="100%" height={260}>
        <Chart data={group(data.byProduct, 'month')}>
          <XAxis dataKey="name" /><YAxis width={90} /><Tooltip />
          {type === 'Line' ? <Line dataKey="revenue" stroke="#5b4bdb" /> : <Bar dataKey="revenue" fill="#5b4bdb" maxBarSize={28} />}
        </Chart>
      </ResponsiveContainer>
    </>
  )
}

export function ProductBreakdown({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={group(data.rows, 'product')}>
                <XAxis dataKey="name" /><YAxis width={90} /><Tooltip /><Bar dataKey="revenue" fill="#10b981" maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function ExportReport({ data }) {
  const { rows, period, product } = data
  const [report, setReport] = useState('')

  const exportCsv = () => {
    const csv = ['Month,Product,Orders,Revenue', ...rows.map((r) => [r.month, r.product, r.orders, r.revenue].map(safeCell).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'sales-demo.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="filters">
        <button className="btn" onClick={() => setReport(`Period: ${period}. Product: ${product}. Revenue ${money(sum(rows, 'revenue'))} from ${sum(rows, 'orders')} orders.`)}>
          Generate report
        </button>
        <button className="btn" onClick={exportCsv}>Export CSV</button>
      </div>
      {report && <p>{report}</p>}
    </>
  )
}
export function ProductTable({ data }) {
  const total = sum(data.rows, 'revenue')
  const items = [...new Set(data.rows.map((r) => r.product))]
    .map((name) => {
      const rows = data.rows.filter((r) => r.product === name)
      return { name, orders: sum(rows, 'orders'), revenue: sum(rows, 'revenue') }
    })
    .sort((a, b) => b.revenue - a.revenue)

  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Rank</th><th>Product</th><th>Orders</th><th>Revenue</th><th>Share</th></tr></thead>
        <tbody>
          {items.map((p, i) => (
            <tr key={p.name}>
              <td>{i + 1}</td><td>{p.name}</td><td>{p.orders}</td><td>{money(p.revenue)}</td>
              <td>{total ? Math.round((p.revenue / total) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}