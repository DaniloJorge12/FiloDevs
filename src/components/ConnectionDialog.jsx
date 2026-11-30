import { useEffect, useRef } from 'react'
import background from '../assets/connection-background.webp'

export default function ConnectionDialog({ retrying, closing, name = 'as notícias', onRetry: on_retry, onContinue: on_continue, onClosed: on_closed }) {
  const dialog_ref = useRef(null)
  const title_ref = useRef(null)

  useEffect(() => {
    const dialog = dialog_ref.current
    dialog.showModal()
    title_ref.current.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialog_ref}
      className="connection-dialog"
      data-closing={closing ? '' : undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && event.animationName === 'connection-exit') on_closed()
      }}
      style={{ '--connection-background': `url("${background}")` }}
      aria-labelledby="connection-title"
      aria-describedby="connection-message"
      onCancel={(event) => {
        event.preventDefault()
        on_continue()
      }}
    >
      <div className="connection-dialog-copy" aria-live="polite">
        <h2 ref={title_ref} id="connection-title" tabIndex={-1}>
          {retrying ? 'Reconectando…' : 'Erro de conexão'}
        </h2>
        <p id="connection-message">
          {retrying
            ? `Estamos tentando carregar ${name}.`
            : `Não foi possível carregar ${name}. Você ainda pode navegar pelo FiloDevs.`}
        </p>
      </div>
      <div className="connection-dialog-actions">
        <button className="connection-action connection-continue" type="button" onClick={on_continue} disabled={closing}>
          <span className="connection-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" focusable="false">
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </span>
          <span>Continuar mesmo assim</span>
        </button>
        <button className="connection-action connection-retry" type="button" onClick={on_retry} disabled={retrying || closing}>
          <span className="connection-action-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
              <path d="M20 3v6h-6l2.2-2.2A6 6 0 1 0 18 12h2a8 8 0 1 1-2.4-5.7L20 3Z" />
            </svg>
          </span>
          <span>{retrying ? 'Tentando novamente…' : 'Tentar novamente'}</span>
        </button>
      </div>
    </dialog>
  )
}
