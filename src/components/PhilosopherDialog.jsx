import { useLayoutEffect, useRef } from 'react'
import ActionIcon from './ActionIcon.jsx'
import CatalogImage from './CatalogImage.jsx'
import PhilosopherNews from './PhilosopherNews.jsx'

export default function PhilosopherDialog({ person, onClose: on_close }) {
  const dialog_ref = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialog_ref}
      className="thinker-dialog"
      aria-labelledby="thinker-dialog-title"
      onCancel={event => {
        event.preventDefault()
        on_close()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) on_close()
      }}
    >
      <div className="thinker-dialog-layout">
        <button type="button" autoFocus className="thinker-dialog-close" aria-label="Fechar perfil" onClick={on_close}>
          <ActionIcon name="close" />
        </button>
        <CatalogImage item={person} type="portrait" />
        <div className="thinker-dialog-copy">
          <h2 id="thinker-dialog-title">{person.title}</h2>
          <div className="thinker-dialog-details">
            {[person.school, person.period, person.years].filter(Boolean).map(detail => <span key={detail}>{detail}</span>)}
          </div>
          {person.body.length
            ? person.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            : <p>Biografia ainda indisponível.</p>}
        </div>
        <PhilosopherNews name={person.title} />
      </div>
    </dialog>
  )
}
