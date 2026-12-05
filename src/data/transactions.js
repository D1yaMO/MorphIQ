const day = (ago) => {
  const d = new Date()
  d.setDate(d.getDate() - ago)
  return d.toLocaleDateString('en-CA')
}

const reasons = ['Insufficient funds', 'Card expired', 'Network timeout', 'Bank declined']

export const today = day(0)

export const transactions = Array.from({ length: 40 }, (_, i) => {
  const status = i % 3 === 0 ? 'Failed' : 'Success'
  const reason = status === 'Failed' ? reasons[(i / 3) % 4] : ''
  return {
    id: `TXN${1000 + i}`,
    customer: `Customer ${String.fromCharCode(65 + (i % 26))}`,
    amount: 500 + ((i * 737) % 9000),
    status,
    reason,
    date: day(i < 24 ? 0 : 1),
    logs: status === 'Failed'
      ? ['Payment initiated', 'Sent to gateway', `Failed: ${reason}`]
      : ['Payment initiated', 'Sent to gateway', 'Payment captured'],
  }
})