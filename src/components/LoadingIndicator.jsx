import { useState } from 'react'

export default function LoadingIndicator({ gif, label }) {
  const [failed, set_failed] = useState(false)

  return (
    <div className="inline-loading" role="status">
      {!failed && <img src={gif} alt="" onError={() => set_failed(true)} />}
      <span>{label}</span>
    </div>
  )
}
