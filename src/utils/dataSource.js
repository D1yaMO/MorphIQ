import { load, save } from './storage.js'

export const uploaded = (type) => {
  const rows = load(`data-${type}`, null)
  return Array.isArray(rows) && rows.length ? rows : null
}

export function keep(type, rows) {
  save(`data-${type}`, rows)
  if (rows && !uploaded(type)) throw new Error('The browser could not save this file')
}