const intents = {
  Transactions: ['transaction', 'payment', 'fail', 'refund'],
  Sales: ['sale', 'revenue', 'orders', 'product', 'report'],
  Monitoring: ['server', 'system', 'health', 'error', 'performance', 'cpu', 'memory', 'alert'],
}

const has = (text, word) => new RegExp(`\\b${word}`).test(text)

export function detectIntent(input) {
  const text = input.toLowerCase()
  const scores = Object.entries(intents)
    .map(([name, words]) => ({ name, matched: words.filter((w) => has(text, w)) }))
    .sort((a, b) => b.matched.length - a.matched.length)

  const [best, second] = scores
  const unclear = best.matched.length === 0 || best.matched.length === second.matched.length

  return {
    intent: unclear ? null : best.name,
    keywords: unclear ? [] : best.matched,
    confidence: unclear ? 0 : best.matched.length / (best.matched.length + second.matched.length),
        timeframe: has(text, 'today') ? 'today'
      : has(text, 'yesterday') ? 'yesterday'
      : has(text, 'this month') ? 'this month'
      : has(text, 'last month') || has(text, 'previous month') ? 'last month'
      : has(text, 'last 6 months') || has(text, 'last six months') ? 'last 6 months'
      : 'not specified',
    urgent: ['urgent', 'asap', 'immediately', 'critical'].some((w) => has(text, w)),
  }
}