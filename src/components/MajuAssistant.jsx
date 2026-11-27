import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export default function MajuAssistant() {
  const trigger_ref = useRef(null)
  const panel_ref = useRef(null)
  const input_ref = useRef(null)
  const message_ref = useRef(null)
  function close_panel() {
    trigger_ref.current?.focus({ preventScroll: true })
    set_closing(true)
  }

  const [open, set_open] = useState(false)
  const [closing, set_closing] = useState(false)

  const [question, set_question] = useState('')
  const [sent_message, set_sent_message] = useState(null)
  const [reply, set_reply] = useState('')
  const [error, set_error] = useState('')
  const [sending, set_sending] = useState(false)

  async function ask_maju(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || sending) return
    set_sent_message({ text, origin: input_ref.current.getBoundingClientRect() })
    set_question('')
    set_sending(true)
    set_error('')
    set_reply('')

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/maju-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }),
      })
      const data = await response.json()
      if (!response.ok) {
        set_question(text)
        set_error(data.error || 'Não consegui falar com a Maju.')
        return
      }
      set_reply(data.reply)
    } catch {
      set_question(text)
      set_error('A Maju não respondeu. Tenta de novo?')
    } finally {
      set_sending(false)
    }
  }

  useLayoutEffect(() => {
    const origin = sent_message?.origin
    const message = message_ref.current
    if (!origin || !message) return
    message.parentElement.scrollTop = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const destination = message.getBoundingClientRect()
    const panel = panel_ref.current
    const bounds = panel.getBoundingClientRect()
    const bubble = message.cloneNode(true)
    bubble.setAttribute('aria-hidden', 'true')
    bubble.classList.add('maju-message-flight')
    bubble.style.left = `${destination.left - bounds.left - panel.clientLeft}px`
    bubble.style.top = `${destination.top - bounds.top - panel.clientTop}px`
    bubble.style.width = `${destination.width}px`
    bubble.style.height = `${destination.height}px`
    panel.append(bubble)

    const reveal = message.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 420, easing: 'steps(1, end)',
    })
    const flight = bubble.animate([
      {
        transform: `translate(${origin.left - destination.left}px, ${origin.top - destination.top}px)`,
        backgroundColor: '#fffaf8',
      },
      { transform: 'translate(0, 0)' },
    ], { duration: 420, easing: 'cubic-bezier(.22, .68, .24, 1)' })
    flight.onfinish = () => bubble.remove()
    return () => {
      flight.cancel()
      reveal.cancel()
      bubble.remove()
    }
  }, [sent_message])

  useEffect(() => {
    if (!open) return
    trigger_ref.current?.focus({ preventScroll: true })
    function on_key(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        close_panel()
      }
    }
    function on_outside(event) {
      if (!panel_ref.current?.contains(event.target) && !trigger_ref.current?.contains(event.target)) set_closing(true)
    }
    document.addEventListener('keydown', on_key)
    document.addEventListener('pointerdown', on_outside)
    return () => {
      document.removeEventListener('keydown', on_key)
      document.removeEventListener('pointerdown', on_outside)
    }
  }, [open])

  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => {
      set_open(false)
      set_closing(false)
    }, 280)
    return () => window.clearTimeout(timer)
  }, [closing])

  return (
    <>
      <button
        className="maju-trigger"
        ref={trigger_ref}
        type="button"
        aria-label={open ? 'Fechar Maju' : 'Abrir Maju'}
        aria-haspopup="dialog"
        aria-controls="maju-panel"
        aria-expanded={open}
        onClick={() => open ? close_panel() : set_open(true)}
      >
        {open ? (
          <span className="maju-close" aria-hidden="true">×</span>
        ) : (
          <img src={`${import.meta.env.BASE_URL}maju-folheando.gif`} alt="" width="360" height="360" draggable="false" />
        )}
      </button>
      {open && (
        <section
          id="maju-panel"
          className={`maju-panel${closing ? ' maju-panel-closing' : ''}`}
          ref={panel_ref}
          role="dialog"
          aria-labelledby="maju-title"
          aria-describedby="maju-description"
        >
          <h2 id="maju-title" className="sr-only">Maju</h2>
          <div className={`maju-avatar${sending ? ' maju-thinking' : ''}`}>
            <img src={`${import.meta.env.BASE_URL}maju-folheando.gif`} alt="" width="360" height="360" draggable="false" />
            <img className="maju-thinking-image" src={`${import.meta.env.BASE_URL}maju-pensando-lendo.gif`} alt="" width="360" height="360" draggable="false" />
          </div>
          <p id="maju-description" className="maju-message maju-description">Tá estudando filosofia? Manda sua dúvida.</p>
          <div className={`maju-conversation${sent_message ? ' maju-conversation-expanded' : ''}`}>
            <div className="maju-conversation-body" tabIndex={sent_message ? 0 : undefined} aria-label="Conversa com a Maju" role="region">
              {sent_message && (
                <p ref={message_ref} className="maju-message maju-sent-message">{sent_message.text}</p>
              )}
              <p className="maju-message maju-reply" role="status">{sending ? 'Pensando…' : reply}</p>
              {error && <p className="maju-message maju-error" role="alert">{error}</p>}
            </div>
          </div>
          <form className="maju-chat-form" onSubmit={ask_maju}>
            <input
              ref={input_ref}
              type="text"
              aria-label="Sua pergunta para a Maju"
              placeholder="Quem foi Sócrates?"
              maxLength={500}
              value={question}
              readOnly={sending}
              onChange={event => set_question(event.target.value)}
            />
            <button type="submit" aria-label="Enviar" disabled={sending || !question.trim()}>
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5m-6 6 6-6 6 6" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  )
}
