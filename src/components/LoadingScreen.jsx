import { useEffect, useState } from 'react'
import logo from '../assets/logo.webp'

export default function LoadingScreen({ closing, onMinimumElapsed: on_minimum_elapsed }) {
  const [visible, set_visible] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => on_minimum_elapsed(true), 1720)
    return () => window.clearTimeout(timer)
  }, [on_minimum_elapsed])

  if (!visible) return null

  return (
    <div
      className={`loading-screen${closing ? ' loading-screen-exit' : ''}`}
      role="status"
      aria-label="Carregando FiloDevs"
      aria-hidden={closing}
      onAnimationEnd={(event) => {
        if (closing && event.target === event.currentTarget) set_visible(false)
      }}
    >
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={logo} />
        <img
          className="loading-logo"
          src={`${import.meta.env.BASE_URL}logo-formando.gif`}
          alt=""
          width="240"
          height="240"
          fetchPriority="high"
          onError={(event) => {
            if (event.currentTarget.src !== new URL(logo, window.location.href).href) event.currentTarget.src = logo
          }}
        />
      </picture>
    </div>
  )
}
