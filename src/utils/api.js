const prefix = 'morphiq-'
const intents = ['Transactions', 'Sales', 'Monitoring']

// A random id per browser. It is not a login.
function clientId() {
  try {
    let id = localStorage.getItem(`${prefix}client`)
    if (!id) {
      id = crypto.randomUUID?.() ?? `c${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
      localStorage.setItem(`${prefix}client`, id)
    }
    return id
  } catch {
    return 'no-storage-client'
  }
}

// Never throws. Returns null if the server is off or says no.
async function call(method, path, body, options = {}) {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'x-client-id': clientId() },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(options.timeout ?? 2000),
      keepalive: options.keepalive,
    })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

// Sends the three saved things to the server. Other keys are ignored.
export function sync(key, value) {
  if (key === 'history' && Array.isArray(value)) {
    call('PUT', '/history', { items: value.map((t) => String(t).slice(0, 200)) })
  } else if (key.startsWith('order-')) {
    call('PUT', `/layout/${key.slice(6)}`, { components: value })
  } else if (key.startsWith('vote-')) {
    call('PUT', `/feedback/${key.slice(5)}`, { vote: value })
  }
}

export function clearServer() {
  call('DELETE', '/state', undefined, { keepalive: true })
}

// Runs once before the app starts: pulls saved data from the server
export async function hydrate() {
  const state = await call('GET', '/state', undefined, { timeout: 1500 })
  if (!state) return
  const read = (key) => {
    try { return JSON.parse(localStorage.getItem(`${prefix}${key}`)) } catch { return null }
  }
  const put = (key, value) => {
    try { localStorage.setItem(`${prefix}${key}`, JSON.stringify(value)) } catch { /* ignore */ }
  }
  if (state.history.length) put('history', state.history)
  for (const intent of intents) {
    const layout = state.layouts[intent]
    if (layout) put(`order-${intent}`, layout)
    else if (read(`order-${intent}`)) sync(`order-${intent}`, read(`order-${intent}`))

    const vote = state.votes[intent]
    if (vote) put(`vote-${intent}`, vote)
    else if (read(`vote-${intent}`)) sync(`vote-${intent}`, read(`vote-${intent}`))
  }
}