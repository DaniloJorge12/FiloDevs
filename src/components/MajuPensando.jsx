import { useState } from 'react'

export default function LoadingIndicator({ gif = `${import.meta.env.BASE_URL}maju-pensando-lendo.gif`, label, hideLabel = true }) {
  const [failed, set_failed] = useState(false)

  return (
    <div className="inline-loading" role="status" aria-label={hideLabel ? label : undefined}>
      {!failed && <img src={gif} alt="" onError={() => set_failed(true)} />}
      {!hideLabel && <span>{label}</span>}
    </div>
  )
}
