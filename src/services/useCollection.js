import { useEffect, useState } from 'react'

export default function useCollection(load, enabled = true) {
  const [items, set_items] = useState(null)
  const [error, set_error] = useState(false)
  const [attempt, set_attempt] = useState(0)

  useEffect(() => {
    if (!enabled || items !== null || error) return
    let active = true
    load().then(result => {
      if (active) set_items(result)
    }).catch(() => {
      if (active) set_error(true)
    })
    return () => { active = false }
  }, [load, attempt, enabled, items, error])

  function retry() {
    set_error(false)
    set_items(null)
    set_attempt(current => current + 1)
  }

  return { items, error, retry }
}
