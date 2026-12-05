const examples = {
  Transactions: ['why did payments fail', 'money did not go through', 'a customer card was declined', 'investigate failed transactions'],
  Sales: ['how much did we sell', 'show our earnings this month', 'which product is doing best', 'prepare a sales report'],
  Monitoring: ['the website is very slow', 'are our servers working', 'check system health', 'the app keeps crashing'],
}

let ready

export function loadModel() {
  ready ??= (async () => {
    const { pipeline } = await import('@huggingface/transformers')
    const extract = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' })
    const embed = async (text) => (await extract(text, { pooling: 'mean', normalize: true })).data
    const bank = []
    for (const [intent, phrases] of Object.entries(examples)) {
      for (const phrase of phrases) bank.push({ intent, vector: await embed(phrase) })
    }
    return { embed, bank }
  })()
  ready.catch(() => { ready = undefined })
  return ready
}

export async function classify(text) {
  const { embed, bank } = await loadModel()
  const query = await embed(text)
  let best = { intent: null, score: 0 }
  for (const { intent, vector } of bank) {
    const score = vector.reduce((sum, v, i) => sum + v * query[i], 0)
    if (score > best.score) best = { intent, score }
  }
  return best.score >= 0.4 ? best : { intent: null, score: best.score }
}