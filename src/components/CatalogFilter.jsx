import { useEffect, useRef } from 'react'
import ActionIcon from './ActionIcon.jsx'

export default function CatalogFilter({ label, options, selected, onChange, icon = 'filter' }) {
  const menu_ref = useRef(null)
  const summary_ref = useRef(null)
  const current = options.find(option => option.value === selected)

  useEffect(() => {
    const menu = menu_ref.current
    function close_outside(event) {
      if (!menu.contains(event.target)) menu.open = false
    }
    document.addEventListener('pointerdown', close_outside)
    return () => document.removeEventListener('pointerdown', close_outside)
  }, [])

  function close() {
    menu_ref.current.open = false
    summary_ref.current.focus()
  }

  return (
    <details className="catalog-filter" ref={menu_ref} onKeyDown={event => {
      if (event.key === 'Escape' && menu_ref.current.open) {
        event.preventDefault()
        close()
      }
    }}>
      <summary ref={summary_ref} aria-label={label}>
        <ActionIcon name={icon} />
        <span>{current?.label || label}</span>
        <ActionIcon name="down" />
      </summary>
      <div className="catalog-filter-options" role="group" aria-label={label}>
        {options.length === 0 && <p>Nenhuma opção disponível.</p>}
        {options.map(option => (
          <button key={option.value} type="button" aria-pressed={selected === option.value} onClick={() => {
            onChange(option.value)
            close()
          }}>
            <span>{option.label}</span>
            {selected === option.value && <ActionIcon name="check" />}
          </button>
        ))}
      </div>
    </details>
  )
}

export function CatalogSearch({ label, ...props }) {
  return (
    <label className="catalog-search">
      <ActionIcon name="search" />
      <input type="search" aria-label={label} {...props} />
    </label>
  )
}
