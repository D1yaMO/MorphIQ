export const servers = [
  { name: 'Server 01', cpu: 85, memory: 72, responseTime: 450, status: 'Warning' },
  { name: 'Server 02', cpu: 42, memory: 55, responseTime: 120, status: 'Healthy' },
  { name: 'Server 03', cpu: 96, memory: 91, responseTime: 980, status: 'Critical' },
]

export const trend = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00'].map((time, i) => ({
  time,
  cpu: [48, 55, 61, 70, 82, 85][i],
  memory: [50, 52, 58, 63, 69, 72][i],
  response: [130, 150, 210, 280, 390, 450][i],
}))

export const alerts = [
  { id: 1, severity: 'Critical', title: 'Server 03 CPU above 95%', detail: 'Process report-worker is using most of the CPU.' },
  { id: 2, severity: 'Warning', title: 'Server 01 slow API responses', detail: '/api/orders averages 450 ms.' },
  { id: 3, severity: 'Critical', title: 'Server 03 memory above 90%', detail: 'Memory has not been released since the last deploy.' },
  { id: 4, severity: 'Warning', title: 'Error rate rising', detail: 'HTTP 500 errors on /api/payments.' },
]
export const errorLogs = [
  { time: '14:58', server: 'Server 03', code: 500, message: 'Report worker ran out of memory' },
  { time: '14:41', server: 'Server 01', code: 504, message: '/api/orders timed out' },
  { time: '14:20', server: 'Server 03', code: 503, message: 'Service unavailable during high CPU' },
  { time: '13:52', server: 'Server 01', code: 500, message: '/api/payments failed' },
  { time: '12:10', server: 'Server 02', code: 404, message: 'Missing product image' },
]