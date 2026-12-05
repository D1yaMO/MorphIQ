import { registry } from './componentRegistry.js'

export const getPriorities = (intent, urgent = false) =>
  Object.entries(registry)
    .filter(([, c]) => c.intent === intent)
    .map(([id, c]) => ({ id, title: c.title, score: c.priority + (urgent ? c.urgentBoost || 0 : 0) }))
    .sort((a, b) => b.score - a.score)