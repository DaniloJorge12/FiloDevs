import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import reading_image from '../assets/maju-folheando.gif'
import thinking_image from '../assets/maju-pensando-lendo.gif'
import talking_image from '../assets/maju-falando.gif'
import MajuNewsCard from './MajuNewsCard.jsx'
import searching_image from '../assets/maju-buscador.gif'
import { profile_phrase_question, profile_phrase_intro, profileWords } from '../services/profilePhrase.js'
import { account_expiry } from '../services/account.js'
import { siteUrl } from '../services/navigation.js'

async function chat_request(question, tag, signal, context, history) {
  let response, data
  try {
    response = await fetch(`${import.meta.env.BASE_URL}api/maju-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, tag, context, history }),
      signal,
    })
    data = await response.json()
  } catch (error) {
    if (signal.aborted) throw error
    throw new Error('A Maju não respondeu. Tenta de novo?')
  }
  if (!response.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
    throw new Error(typeof data.error === 'string' ? data.error : 'Não consegui falar com a Maju. Tenta de novo?')
  }
  return data
}

function source_cards(items) {
  const sources = []
  const seen = new Set()
  for (const source of Array.isArray(items) ? items : []) {
    if (typeof source?.title !== 'string' || !source.title.trim() || typeof source.url !== 'string') continue
    try {
      const url = new URL(source.url)
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || seen.has(url.href)) continue
      sources.push({ title: source.title.trim(), url: url.href })
      seen.add(url.href)
      if (sources.length === 3) break
    } catch {
      continue
    }
  }
  return sources
}

export default function MajuAssistant({ account, onPhraseSave }) {
  const trigger_ref = useRef(null)
  const panel_ref = useRef(null)
  const content_ref = useRef(null)
  const thread_ref = useRef(null)
  const follow_thread = useRef(true)
  const keep_compact = useRef(false)
  const input_ref = useRef(null)
  const form_ref = useRef(null)
  const message_ref = useRef(null)
  const request_ref = useRef(null)
  const animated_message_ref = useRef(null)
  const phrase_cache = useRef(new Map())
  const [phrase_account, set_phrase_account] = useState(null)
  const phrase_save_lock = useRef(false)
  const [open, set_open] = useState(false)
  const [expanded, set_expanded] = useState(false)
  const [history, set_history] = useState([])
  const [closing, set_closing] = useState(false)
  const [question, set_question] = useState('')
  const [sent_message, set_sent_message] = useState(null)
  const [reply, set_reply] = useState('')
  const [related_sources, set_related_sources] = useState([])
  const [typed_length, set_typed_length] = useState(0)
  const [error, set_error] = useState('')
  const [sending, set_sending] = useState(false)
  const [arrived, set_arrived] = useState(false)
  const [news_phase, set_news_phase] = useState('idle')
  const [news_reply, set_news_reply] = useState('')
  const [news_typed_length, set_news_typed_length] = useState(0)
  const [news_error, set_news_error] = useState('')
  const [phrase_stage, set_phrase_stage] = useState(null)
  const [phrase_saving, set_phrase_saving] = useState(false)
  const [phrase_saved, set_phrase_saved] = useState(false)
  const [phrase_error, set_phrase_error] = useState('')
  const phrase_mode = Boolean(phrase_stage && account?.token === phrase_account)
  const answering = Boolean(reply && arrived)
  const characters = Array.from(reply)
  const finished = answering && typed_length >= characters.length
  const news_open = news_phase !== 'idle'
  const news_characters = Array.from(news_reply)
  const news_finished = news_phase === 'answering' && news_reply && news_typed_length >= news_characters.length

  const can_write = !sending && !phrase_saving && (!sent_message || Boolean(error) || (finished && (!news_open || news_finished || (news_phase === 'answering' && news_error))))

  useLayoutEffect(() => {
    const thread = thread_ref.current
    if (thread && follow_thread.current) thread.scrollTop = thread.scrollHeight
  }, [open, expanded, sent_message, typed_length, finished, error, can_write, news_phase, news_typed_length])

  function collapse_panel() {
    keep_compact.current = true
    set_expanded(false)
  }

  function close_panel() {
    trigger_ref.current?.focus({ preventScroll: true })
    set_closing(true)
  }

  function require_login() {
    if (account?.usuario && account_expiry(account.token) > Date.now()) return true
    request_ref.current?.abort()
    close_panel()
    const login = siteUrl('/login')
    if (window.location.pathname !== login) {
      window.history.pushState(null, '', login)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    return false
  }

  function reset_answer() {
    set_reply('')
    set_related_sources([])
    set_typed_length(0)
    set_error('')
    set_arrived(false)
    set_news_phase('idle')
    set_news_reply('')
    set_news_typed_length(0)
    set_news_error('')
  }

  useEffect(() => {
    function start_phrase() {
      if (!account?.token || phrase_save_lock.current) return
      request_ref.current?.abort()
      reset_answer()
      set_phrase_account(account.token)
      keep_compact.current = false
      follow_thread.current = true
      set_open(true)
      set_closing(false)
      set_expanded(false)
      set_history([])
      set_question('')
      set_sending(false)
      set_phrase_stage('words')
      set_phrase_saved(false)
      set_phrase_error('')
      set_sent_message({ text: profile_phrase_question })
      set_reply(profile_phrase_intro)
      set_arrived(true)
    }
    window.addEventListener('maju:create-profile-phrase', start_phrase)
    return () => window.removeEventListener('maju:create-profile-phrase', start_phrase)
  }, [account?.token])

  async function add_phrase() {
    if (phrase_save_lock.current || phrase_saved || !finished || !account || account.token !== phrase_account) return
    phrase_save_lock.current = true
    set_phrase_saving(true)
    set_phrase_error('')
    try {
      await onPhraseSave(reply, phrase_account)
      set_phrase_saved(true)
    } catch (failure) {
      set_phrase_error(failure.message || 'Não foi possível adicionar a frase ao perfil.')
    } finally {
      phrase_save_lock.current = false
      set_phrase_saving(false)
    }
  }

  async function ask_maju(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || !can_write) return
    if (!require_login()) return
    const words = phrase_mode ? profileWords(text) : null
    if (phrase_mode && !words) {
      set_error('Me envie só três palavras, separadas por vírgulas. Por exemplo: música, curiosidade, amizade.')
      return
    }
    const next_history = finished
      ? [...history, { question: sent_message.text, reply, news_reply, news_error, sources: related_sources }]
      : history
    set_history(next_history)
    reset_answer()
    set_phrase_error('')
    set_phrase_saved(false)
    keep_compact.current = false
    follow_thread.current = true
    set_sent_message({ text, origin: input_ref.current.getBoundingClientRect(), form: form_ref.current.getBoundingClientRect() })
    set_question('')
    set_sending(true)
    panel_ref.current?.focus({ preventScroll: true })
    const controller = new AbortController()
    request_ref.current = controller
    try {
      if (words) {
        const cache_key = `${account?.usuario?.id}:${words.join(',').toLocaleLowerCase('pt-BR')}`
        const cached = phrase_cache.current.get(cache_key)
        const data = cached || await chat_request(words.join(', '), 'frase-perfil', controller.signal)
        if (controller.signal.aborted) return
        if (!cached) {
          if (phrase_cache.current.size >= 10) phrase_cache.current.delete(phrase_cache.current.keys().next().value)
          phrase_cache.current.set(cache_key, data)
        }
        set_reply(data.reply)
        set_phrase_stage('generated')
        return
      }
      const context_history = next_history.slice(-6).map(({ question, reply }) => ({ question, reply }))
      const data = await chat_request(text, 'web', controller.signal, undefined, context_history)
      if (controller.signal.aborted) return
      set_reply(data.reply)
    } catch (error) {
      if (controller.signal.aborted) return
      set_question(text)
      set_error(error.message || 'A Maju não respondeu. Tenta de novo?')
    } finally {
      if (!controller.signal.aborted) set_sending(false)
    }
  }

  async function ask_news() {
    if (!finished || sending || news_open) return
    if (!require_login()) return
    keep_compact.current = false
    follow_thread.current = true
    const controller = new AbortController()
    request_ref.current = controller
    const started = performance.now()
    set_news_phase('searching')
    set_news_error('')
    set_sending(true)
    try {
      const data = await chat_request(sent_message.text, 'noticias', controller.signal, reply)
      await new Promise(resolve => window.setTimeout(resolve, Math.max(0, 1600 - (performance.now() - started))))
      if (controller.signal.aborted) return
      set_news_reply(data.reply)
      try {
        set_related_sources(source_cards(data.sources))
      } catch {
        set_related_sources([])
      }
      set_news_phase('leaving')
    } catch (error) {
      if (controller.signal.aborted) return
      set_news_error(error.message || 'Não consegui buscar notícias agora.')
      set_news_phase('leaving')
    } finally {
      if (!controller.signal.aborted) set_sending(false)
    }
  }

  useEffect(() => () => request_ref.current?.abort(), [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [open])

  useEffect(() => {
    if (news_phase !== 'leaving') return
    const timer = window.setTimeout(() => set_news_phase('answering'), 260)
    return () => window.clearTimeout(timer)
  }, [news_phase])

  useEffect(() => {
    if (news_phase !== 'answering' || !news_reply || !open) return
    const length = Array.from(news_reply).length
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let interval
    const timer = window.setTimeout(() => {
      if (reduced) {
        set_news_typed_length(length)
        return
      }
      interval = window.setInterval(() => {
        set_news_typed_length(current => {
          const next = Math.min(current + 2, length)
          if (next === length) window.clearInterval(interval)
          return next
        })
      }, 24)
    }, reduced ? 0 : 180)
    return () => { window.clearTimeout(timer); window.clearInterval(interval) }
  }, [news_phase, news_reply, open])

  useLayoutEffect(() => {
    const panel = panel_ref.current
    const content = content_ref.current
    const thread = thread_ref.current
    const messages = thread?.firstElementChild
    if (!open || closing || expanded || !panel || !content || !messages) return

    function resize() {
      const style = window.getComputedStyle(panel)
      const spacing = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
        .reduce((total, property) => total + parseFloat(style[property]), 0)
      panel.style.setProperty('--maju-content-height', `${content.offsetHeight + spacing}px`)
      if (sent_message && !keep_compact.current && messages.offsetHeight > thread.clientHeight + 1) {
        set_expanded(true)
      }
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(content)
    observer.observe(messages)
    return () => observer.disconnect()
  }, [open, closing, expanded, sent_message])

  useEffect(() => {
    if (!sent_message) return
    const timer = window.setTimeout(() => set_arrived(true), 900)
    return () => window.clearTimeout(timer)
  }, [sent_message])

  useEffect(() => {
    if (!answering || !open) return
    const length = Array.from(reply).length
    const reduced_motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let interval
    const timer = window.setTimeout(() => {
      if (reduced_motion) {
        set_typed_length(length)
        return
      }
      interval = window.setInterval(() => {
        set_typed_length(current => {
          const next = Math.min(current + 2, length)
          if (next === length) window.clearInterval(interval)
          return next
        })
      }, 24)
    }, reduced_motion ? 0 : 420)
    return () => {
      window.clearTimeout(timer)
      window.clearInterval(interval)
    }
  }, [answering, reply, open])

  useLayoutEffect(() => {
    const message = message_ref.current
    const panel = panel_ref.current
    if (!sent_message?.origin || !sent_message.form || !message || !panel || !open) return
    if (animated_message_ref.current === sent_message) return
    animated_message_ref.current = sent_message
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const origin = sent_message.origin
    const destination = message.getBoundingClientRect()
    const bounds = panel.getBoundingClientRect()
    const bubble = message.cloneNode(true)
    bubble.setAttribute('aria-hidden', 'true')
    bubble.classList.add('maju-message-flight')
    bubble.style.left = `${destination.left - bounds.left - panel.clientLeft}px`
    bubble.style.top = `${destination.top - bounds.top - panel.clientTop}px`
    bubble.style.width = `${destination.width}px`
    const cover = document.createElement('div')
    cover.className = 'maju-input-cover'
    cover.style.left = `${sent_message.form.left - bounds.left - panel.clientLeft}px`
    cover.style.top = `${sent_message.form.top - bounds.top - panel.clientTop}px`
    cover.style.width = `${sent_message.form.width}px`
    cover.style.height = `${sent_message.form.height}px`
    panel.append(bubble, cover)
    const reveal = message.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 720, easing: 'steps(1, end)' })
    const flight = bubble.animate([
      { transform: `translate(${origin.left - destination.left}px, ${origin.top - destination.top + 14}px)`, opacity: 0 },
      { opacity: 1, offset: .18 },
      { transform: 'translate(0, 0)', opacity: 1 },
    ], { duration: 720, easing: 'cubic-bezier(.22, .68, .24, 1)' })
    const fade = cover.animate([{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: 0 }], { duration: 720 })
    flight.onfinish = () => { bubble.remove(); cover.remove() }
    return () => {
      flight.cancel()
      reveal.cancel()
      fade.cancel()
      bubble.remove()
      cover.remove()
    }
  }, [sent_message, open, expanded])

  useEffect(() => {
    if (!open) return
    function on_key(event) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault()
        if (expanded) collapse_panel()
        else close_panel()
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
  }, [open, expanded])

  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(() => {
      keep_compact.current = false
      set_open(false)
      set_expanded(false)
      set_closing(false)
    }, 280)
    return () => window.clearTimeout(timer)
  }, [closing])

  return (
    <>
      <button
        className={`maju-trigger${open && !closing ? ' maju-trigger-open' : ''}`}
        ref={trigger_ref}
        type="button"
        aria-label={open ? 'Fechar Maju' : 'Abrir Maju'}
        aria-haspopup="dialog"
        aria-controls="maju-panel"
        aria-expanded={open}
        onClick={() => closing ? set_closing(false) : open ? close_panel() : set_open(true)}
      >
        <img src={reading_image} alt="" width="240" height="240" draggable="false" />
        <span className="maju-close" aria-hidden="true">×</span>
      </button>
      {open && (
        <section
          id="maju-panel"
          className={`maju-panel${sent_message ? ' maju-submitted' : ''}${answering ? ' maju-answering' : ''}${news_open ? ' maju-news-mode' : ''}${expanded ? ' maju-expanded' : ''}${closing ? ' maju-panel-closing' : ''}`}
          ref={panel_ref}
          role={expanded ? undefined : "dialog"}
          tabIndex={-1}
          aria-labelledby="maju-title"
          aria-describedby={!sent_message ? 'maju-description' : undefined}
        >
          <div ref={content_ref} className="maju-panel-content">
            <div className="maju-panel-heading">
              <h2 id="maju-title">Maju Assistant</h2>
              <button
                type="button"
                className="maju-expand"
                aria-label={expanded ? 'Voltar ao painel' : 'Expandir Maju'}
                aria-pressed={expanded}
                onClick={() => expanded ? collapse_panel() : set_expanded(true)}
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={expanded ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'} />
                </svg>
              </button>
            </div>
            <div
              ref={thread_ref}
              className="maju-thread"
              onScroll={event => {
                const thread = event.currentTarget
                follow_thread.current = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 48
              }}
            >
              <div className="maju-thread-messages">
                {history.map((turn, index) => (
                  <div className="maju-past-turn" key={index}>
                    <p className="maju-message maju-sent-message">{turn.question}</p>
                    <div className="maju-reply-bubble"><p className="maju-reply">{turn.reply}</p></div>
                    {turn.news_reply && <p className="maju-reply maju-past-news">{turn.news_reply}</p>}
                    {turn.news_error && <p className="maju-error">{turn.news_error}</p>}
                    {turn.sources.length > 0 && <MajuNewsCard sources={turn.sources} onNavigate={close_panel} />}
                  </div>
                ))}
                {sent_message && <p ref={message_ref} className="maju-message maju-sent-message" title={sent_message.text}>{sent_message.text}</p>}
                <div className="maju-stage">
                  <div className="maju-avatar" aria-hidden="true">
                    <img className="maju-reading-image" src={reading_image} alt="" width="240" height="240" draggable="false" />
                    <img className="maju-thinking-image" src={thinking_image} alt="" width="240" height="240" draggable="false" />
                    <img className="maju-talking-image" src={talking_image} alt="" width="240" height="240" draggable="false" />
                  </div>
                  {!sent_message && <p id="maju-description" className="maju-message maju-description">Tá estudando filosofia? Manda sua dúvida.</p>}
                  <span className="sr-only" role="status">{sent_message && !answering && !error ? 'Pensando…' : finished ? 'Resposta pronta.' : ''}</span>
                  {answering && (
                    <div className={`maju-reply-bubble${!finished ? ' maju-typing' : ''}`}>
                      <p className="maju-reply" title={finished ? reply : undefined} aria-label="Resposta da Maju">{characters.slice(0, typed_length).join('')}</p>
                      <p className="sr-only" role="status">{finished ? reply : ''}</p>
                    </div>
                  )}
                  {error && <p className="maju-message maju-error" role="alert">{error}</p>}
                </div>
                {news_open && (
                  <div className="maju-news-stage" data-phase={news_phase}>
                    {(news_phase === 'searching' || news_phase === 'leaving') && (
                      <div className={`maju-search-scene${news_phase === 'leaving' ? ' maju-search-leaving' : ''}`}>
                        <img src={searching_image} alt="" width="240" height="240" draggable="false" />
                        <p role="status">Buscando notícias sobre o assunto…</p>
                      </div>
                    )}
                    {news_phase === 'answering' && (
                      <div className="maju-news-result">
                        <div className="maju-news-answer">
                          <img src={talking_image} alt="" width="64" height="64" draggable="false" />
                          <div className={`maju-news-bubble${!news_finished && news_reply ? ' maju-typing' : ''}`}>
                            {news_error ? <p className="maju-error" role="alert">{news_error}</p> : (
                              <>
                                <p className="maju-reply" title={news_finished ? news_reply : undefined}>{news_characters.slice(0, news_typed_length).join('')}</p>
                                <p className="sr-only" role="status">{news_finished ? news_reply : ''}</p>
                              </>
                            )}
                          </div>
                        </div>
                        {news_finished && related_sources.length > 0 && <MajuNewsCard sources={related_sources} onNavigate={close_panel} />}
                      </div>
                    )}
                  </div>
                )}
                {finished && !news_open && !phrase_mode && (
                  <div className="maju-actions">
                    <button type="button" className="maju-news-action" onClick={ask_news}>Pesquisar notícia relacionada</button>
                  </div>
                )}
                {finished && phrase_mode && phrase_stage === 'generated' && (
                  <div className="maju-actions maju-phrase-actions">
                    <button type="button" className="maju-phrase-add" disabled={phrase_saving || phrase_saved} onClick={add_phrase}>
                      {phrase_saved ? 'Adicionada ao perfil' : phrase_saving ? 'Adicionando…' : 'Adicionar ao perfil'}
                    </button>
                    {phrase_saved && <p role="status">Sua frase já aparece no perfil.</p>}
                    {phrase_error && <p className="maju-error" role="alert">{phrase_error}</p>}
                  </div>
                )}
                {finished && phrase_mode && (
                  <button className="maju-phrase-exit" type="button" disabled={phrase_saving} onClick={() => { set_phrase_stage(null); set_phrase_error(''); set_error(''); set_question('') }}>Voltar à conversa</button>
                )}
              </div>
            </div>
            {can_write && (
              <form ref={form_ref} className="maju-chat-form" onSubmit={ask_maju}>
                <input
                  ref={input_ref}
                  type="text"
                  aria-label="Sua pergunta para a Maju"
                  placeholder={phrase_mode ? 'Suas três palavras…' : sent_message ? 'Escreva sua pergunta…' : 'Quem foi Sócrates?'}
                  maxLength={phrase_mode ? 92 : 500}
                  value={question}
                  onChange={event => set_question(event.target.value)}
                />
                <button type="submit" aria-label="Enviar" disabled={sending || !question.trim()}>
                  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 19V5m-6 6 6-6 6 6" />
                  </svg>
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </>
  )
}
