const columns = {
  sales: {
    date: ['date', 'order date', 'sale date'],
    product: ['product', 'product name', 'item'],
    orders: ['orders', 'order count', 'quantity', 'qty'],
    revenue: ['revenue', 'total', 'sales', 'amount'],
  },
  transactions: {
    id: ['id', 'transaction id', 'txn id'],
    customer: ['customer', 'customer name', 'name'],
    amount: ['amount', 'total', 'value'],
    status: ['status', 'payment status'],
    reason: ['reason', 'failure reason'],
    date: ['date', 'transaction date'],
  },
}

const statuses = {
  failed: 'Failed', failure: 'Failed', declined: 'Failed',
  success: 'Success', successful: 'Success', paid: 'Success', completed: 'Success',
  resolved: 'Resolved',
}

function parse(text) {
  const rows = [[]]
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { rows.at(-1).push(cell); cell = '' }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]) }
    else if (c !== '\r') cell += c
  }
  rows.at(-1).push(cell)
  return rows.filter((r) => r.some((v) => v.trim()))
}

function toNumber(value, name, line) {
  const clean = value.replace(/[₹,\s]/g, '')
  const n = Number(clean)
  if (!clean || !Number.isFinite(n) || n < 0) throw new Error(`Row ${line}: "${name}" must be a positive number`)
  return n
}

function toDate(value, line) {
  const d = new Date(`${value}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    throw new Error(`Row ${line}: date must look like 2026-12-05`)
  }
  return value
}

export function readCsv(text, type) {
  const [header, ...body] = parse(text.replace(/^\uFEFF/, ''))
  if (!header || !body.length) throw new Error('The file has no data rows')
  if (body.length > 5000) throw new Error('Use 5000 rows or fewer')

  const names = header.map((h) => h.trim().toLowerCase().replace(/[_-]+/g, ' '))
  const index = {}
  for (const [key, aliases] of Object.entries(columns[type])) {
    index[key] = names.findIndex((n) => aliases.includes(n))
    if (index[key] < 0 && key !== 'reason') throw new Error(`Missing column: ${key}`)
  }

  const ids = new Set()
  const rows = body.map((cells, i) => {
    const line = i + 2
    const get = (key) => (cells[index[key]] ?? '').trim()
    const need = (key) => {
      if (!get(key)) throw new Error(`Row ${line}: "${key}" is empty`)
      return get(key)
    }
    const date = toDate(need('date'), line)

    if (type === 'sales') {
      return {
        date,
        month: new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
        product: need('product'),
        orders: toNumber(need('orders'), 'orders', line),
        revenue: toNumber(need('revenue'), 'revenue', line),
      }
    }

    const id = need('id')
    if (ids.has(id)) throw new Error(`Row ${line}: duplicate id "${id}"`)
    ids.add(id)
    const status = statuses[need('status').toLowerCase()]
    if (!status) throw new Error(`Row ${line}: status must be Failed, Success or Resolved`)
    const reason = status === 'Success' ? '' : get('reason') || 'Not given'
    return {
      id,
      customer: need('customer'),
      amount: toNumber(need('amount'), 'amount', line),
      status,
      reason,
      date,
      logs: [`Status in file: ${status}`, ...(reason ? [`Reason: ${reason}`] : [])],
    }
  })

  return rows.sort((a, b) => a.date.localeCompare(b.date))
}

export async function readFile(file, type) {
  if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Choose a .csv file')
  if (file.size > 1024 * 1024) throw new Error('The file must be under 1 MB')
  return readCsv(await file.text(), type)
}

// Stops spreadsheet apps treating text as a formula
export function safeCell(value) {
  let text = String(value)
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}