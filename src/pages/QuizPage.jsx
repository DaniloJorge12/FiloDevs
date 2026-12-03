import CatalogFilter from '../components/CatalogFilter.jsx'
import { useRef, useState } from 'react'
import ActionIcon from '../components/ActionIcon.jsx'
import CollectionStatus, { CollectionError } from '../components/CollectionStatus.jsx'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { correctQuestion, correctQuiz, getQuestions } from '../services/content.js'
import useCollection from '../services/useCollection.js'
import './quiz.css'

export default function QuizPage({ gif }) {
  const { items: questions, error, retry } = useCollection(getQuestions)
  const [step, set_step] = useState(-1)
  const [answers, set_answers] = useState({})
  const [single_id, set_single_id] = useState('')
  const [practice, set_practice] = useState('')
  const [practice_open, set_practice_open] = useState(false)
  const [leaving, set_leaving] = useState(false)
  const [result, set_result] = useState(null)
  const [failed, set_failed] = useState(false)
  const [pending, set_pending] = useState(false)
  const submitting = useRef(false)
  const question_ref = useRef(null)
  const selected = single_id ? questions.filter(item => String(item.id) === single_id) : questions
  const question = selected?.[step]

  function start(id = '') {
    set_single_id(id)
    set_answers({})
    set_result(null)
    set_failed(false)
    set_leaving(false)
    set_step(0)
    window.requestAnimationFrame(() => question_ref.current?.focus({ preventScroll: true }))
  }

  function choose(letter) {
    if (leaving) return
    set_answers(current => ({ ...current, [question.id]: letter }))
    set_leaving(true)
  }

  async function finish() {
    if (submitting.current) return
    submitting.current = true
    set_pending(true)
    set_failed(false)
    try {
      const responses = selected.map(item => ({ questaoId: item.id, resposta: answers[item.id] }))
      const data = single_id
        ? await correctQuestion(responses[0].questaoId, responses[0].resposta)
        : await correctQuiz(responses)
      set_result(data)
    } catch {
      set_failed(true)
    } finally {
      submitting.current = false
      set_pending(false)
    }
  }

  const details = result ? (single_id ? [result] : result.detalhes ?? []) : []

  return (
    <main className="container editorial-page quiz-page">
      <h1 className="sr-only">Simulados</h1>
      {!questions?.length ? (
        <CollectionStatus items={questions} error={error} onRetry={retry} name="questões" gif={gif} modal />
      ) : step < 0 ? (
        <section className="quiz-stage quiz-welcome" key="welcome">
          <p className="quiz-kicker">{questions.length} {questions.length === 1 ? 'questão disponível' : 'questões disponíveis'}</p>
          <h2>Pratique no seu ritmo.</h2>
          <div className="quiz-actions">
            {!practice_open && <button className="quiz-primary" type="button" onClick={() => start()}>Começar simulado <ActionIcon /></button>}
            <button className="quiz-secondary" type="button" aria-expanded={practice_open} aria-controls="quiz-practice" onClick={() => set_practice_open(value => !value)}>{practice_open ? 'Simulado completo' : 'Escolher questão'} <ActionIcon name={practice_open ? 'left' : 'down'} /></button>
          </div>
          {practice_open && <div className="quiz-practice" id="quiz-practice">
            <CatalogFilter label="Escolher uma questão" icon="book" selected={practice}
              options={questions.map((item, index) => ({ value: String(item.id), label: `${index + 1}. ${item.prompt.slice(0, 65)}${item.prompt.length > 65 ? '…' : ''}` }))}
              onChange={set_practice} />
            <button className="quiz-primary" type="button" disabled={!practice} onClick={() => start(practice)}>Praticar <ActionIcon /></button>
          </div>}
          <SiteLink className="quiz-library-link" to="/biblioteca">Revisar na Biblioteca <ActionIcon name="next" /></SiteLink>
        </section>
      ) : question ? (
        <section className="quiz-stage quiz-step" key="questions">
          <div className="quiz-step-top"><p className="quiz-kicker">Questão {step + 1} <span>/ {selected.length}</span></p>{question.source && <p className="quiz-source">{question.source}</p>}</div>
          <div className="quiz-progress" role="progressbar" aria-label="Progresso do simulado" aria-valuemin={0} aria-valuemax={selected.length} aria-valuenow={step}>
            <span style={{ width: `${step / selected.length * 100}%` }} />
          </div>
          <div className="quiz-question-body" key={question.id} data-leaving={leaving ? '' : undefined}
            onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'quiz-answer-out') { set_step(value => value + 1); set_leaving(false); window.requestAnimationFrame(() => question_ref.current?.focus({ preventScroll: true })) } }}>
            <h2 ref={question_ref} tabIndex={-1}>{question.prompt}</h2>
            <div className="quiz-choices">
              {Object.entries(question.options).map(([letter, option], index) => (
                <button key={letter} className="quiz-choice" type="button" disabled={leaving} onClick={() => choose(letter)} aria-pressed={answers[question.id] === letter} style={{ '--choice-delay': `${index * 25}ms` }}>
                  <span className="quiz-letter">{letter}</span><span>{option}</span>{answers[question.id] === letter && <ActionIcon name="check" />}
                </button>
              ))}
            </div>
          </div>
          <button className="quiz-back" type="button" disabled={leaving} onClick={() => set_step(step - 1)}>
            <ActionIcon name="left" /> {step === 0 ? 'Sair do simulado' : 'Questão anterior'}
          </button>
        </section>
      ) : (
        <section className="quiz-stage quiz-finish" key={result ? 'result' : 'finish'}>
          {result ? (
            <>
              <h2 ref={question_ref} tabIndex={-1}>Seu resultado</h2>
              {!single_id && <p className="quiz-score"><strong>{result.acertos}<span> / {result.totalQuestoes}</span></strong><span>{result.porcentagem}% de acertos</span></p>}
              <div className="quiz-results">
                {details.map((item, index) => (
                  <details className="quiz-result-item" key={item.questaoId}>
                    <summary><span>Questão {index + 1}</span><span className="quiz-result-status" data-correct={item.acertou ? '' : undefined}>{item.erro ? 'Indisponível' : item.acertou ? 'Acertou' : 'Errou'}</span><ActionIcon name="down" /></summary>
                    <div>{item.erro ? <p>{item.erro}</p> : <><p>Sua resposta: {item.respostaEnviada} · Correta: {item.correta}</p><p>{selected.find(entry => entry.id === item.questaoId)?.options[item.correta]}</p>{item.correcao && <p>{item.correcao}</p>}</>}</div>
                  </details>
                ))}
              </div>
              <div className="quiz-actions"><button type="button" className="quiz-primary" onClick={() => start(single_id)}>Refazer <ActionIcon name="next" /></button><button type="button" className="quiz-secondary" onClick={() => set_step(-1)}>Voltar ao início</button></div>
            </>
          ) : (
            <>
              <h2 ref={question_ref} tabIndex={-1}>Tudo pronto.</h2>
              {!pending && !failed && <p className="quiz-ready">{selected.length} {selected.length === 1 ? 'questão respondida' : 'questões respondidas'}.</p>}
              {pending && <LoadingIndicator gif={gif} label="Corrigindo respostas…" />}
              {failed && <CollectionError name="o resultado" onRetry={finish} />}
              <div className="quiz-actions">
              {!failed && <button className="quiz-primary" type="button" disabled={pending} onClick={finish}>{pending ? 'Corrigindo…' : 'Ver resultado'} <ActionIcon /></button>}
              <button className="quiz-secondary" type="button" disabled={pending} onClick={() => {
                set_failed(false)
                set_step(step - 1)
              }}>
                <ActionIcon name="left" /> Revisar
              </button>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  )
}
