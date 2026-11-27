import { useEffect, useState } from 'react'

export default function LoadingScreen({ closing, gif, onMinimumElapsed: on_minimum_elapsed }) {
  const [image_status, set_image_status] = useState('loading')
  const [visible, set_visible] = useState(true)

  useEffect(() => {
    if (image_status !== 'loading') {
      const timer = window.setTimeout(() => on_minimum_elapsed(true), 2000)
      return () => window.clearTimeout(timer)
    }

    const fallback = window.setTimeout(() => set_image_status('unavailable'), 4000)
    return () => window.clearTimeout(fallback)
  }, [image_status, on_minimum_elapsed])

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
      {image_status !== 'ready' && (
        <span className="loading-brand" aria-hidden="true">
          FiloDevs
        </span>
      )}
      {image_status !== 'unavailable' && (
        <img
          className="loading-gif"
          src={gif}
          alt=""
          hidden={image_status !== 'ready'}
          onLoad={() => set_image_status('ready')}
          onError={() => set_image_status('unavailable')}
        />
      )}
    </div>
  )
}
