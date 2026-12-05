import { useEffect, useState } from 'react'
import { load, save } from '../utils/storage.js'

export function useStored(key, initial, store = localStorage) {
  const [value, setValue] = useState(() => load(key, initial, store))
  useEffect(() => save(key, value, store), [key, value, store])
  return [value, setValue]
}