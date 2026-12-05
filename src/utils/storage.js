export function load(key, fallback, store = localStorage) {
  try {
    return JSON.parse(store.getItem(`morphiq-${key}`)) ?? fallback
  } catch {
    return fallback
  }
}

export function save(key, value, store = localStorage) {
  try {
    store.setItem(`morphiq-${key}`, JSON.stringify(value))
  } catch {
    // storage unavailable: keep working without saving
  }
}