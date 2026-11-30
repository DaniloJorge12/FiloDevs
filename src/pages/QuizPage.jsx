import { useRef, useState } from 'react'
import ActionIcon from '../components/ActionIcon.jsx'
import CollectionStatus, { CollectionError } from '../components/CollectionStatus.jsx'
import LoadingIndicator from '../components/LoadingIndicator.jsx'
import SiteLink from '../components/SiteLink.jsx'
import { correctQuestion, correctQuiz, getQuestions } from '../services/content.js'
import useCollection from '../services/useCollection.js'

export default function QuizPage({ gif }) {
  const { items: questions, error, retry } = useCollection(getQuestions)
  const [step, set_step] = useState(-1)
  const [answers, set_answers] = useState({})
  const [single_id, set_single_id] = useState('')
  const [practice, set_practice] = useState('')
  const [result, set_result] = useState(null)
  const [failed, set_failed] = useState(false)
  const [pending, set_pending] = useState(false)
  const submitting = useRef(false)
  const selected = single_id ? questions.filter(item => String(item.id) === single_id) : questions
  const question = selected?.[step]

  function start(id = '') {
    set_single_id(id)
    set_answers({})
    set_result(null)
    set_failed(false)
    set_step(0)
  }

  function choose(letter) {
    set_answers(current => ({ ...current, [question.id]: letter }))
    set_step(step + 1)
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

  const details = result ? (single_id ? [result] : result.detalhes) : []

  return (
    <main className="container editorial-page quiz-page">
      <p className="eyebrow">Simulado / Filosofia</p>
      {!questions?.length ? (
        <CollectionStatus items={questions} error={error} onRetry={retry} name="questões" gif={gif} modal />
      ) : step < 0 ? (
        <>
          <h1>
            Pense. Escolha.
            <br />
            Aprenda de novo.
          </h1>
          <section className="subject-situation">
            <h2>{questions.length} {questions.length === 1 ? 'questão' : 'questões'}</h2>
            <p>Cada resposta leva à próxima questão. Você pode voltar e alterar uma resposta.</p>
            <button className="button button-primary" type="button" onClick={() => start()}>
              Começar simulado <ActionIcon />
            </button>
          </section>
          <div className="catalog-controls">
            <select aria-label="Escolher questão para praticar" value={practice} onChange={event => set_practice(event.target.value)}>
              <option value="">Escolher uma questão</option>
              {questions.map((item, index) => <option key={item.id} value={item.id}>Questão {index + 1}</option>)}
            </select>
            <button className="text-link" type="button" disabled={!practice} onClick={() => start(practice)}>Praticar questão</button>
          </div>
          <SiteLink className="text-link related-link" to="/biblioteca">
            Revisar conceitos antes <ActionIcon />
          </SiteLink>
        </>
      ) : question ? (
        <section key={step} className="quiz-step content-enter">
          <h1>Questão {step + 1} de {selected.length}</h1>
          <progress value={step + 1} max={selected.length} aria-label="Progresso do simulado" />
          {question.source && <p className="eyebrow">{question.source}</p>}
          <h2>{question.prompt}</h2>
          <div className="quiz-choices">
            {Object.entries(question.options).map(([letter, option]) => (
              <button key={letter} className="editorial-card" type="button" onClick={() => choose(letter)} aria-pressed={answers[question.id] === letter}>
                {letter} · {option}
              </button>
            ))}
          </div>
          <button className="text-link" type="button" onClick={() => set_step(step - 1)}>
            <ActionIcon name="left" /> {step === 0 ? 'Sair do simulado' : 'Questão anterior'}
          </button>
        </section>
      ) : (
        <section className="quiz-step content-enter">
          {result ? (
            <>
              <h1>Seu resultado</h1>
              {!single_id && <p>{result.acertos} de {result.totalQuestoes} respostas corretas · {result.erros} erros · {result.porcentagem}%</p>}
              <div className="quiz-choices">
                {details.map((item, index) => (
                  <div className="editorial-card" key={item.questaoId}>
                    <h2>Questão {index + 1}</h2>
                    {item.erro ? <p>{item.erro}</p> : (
                      <>
                        <p>{item.acertou ? 'Você acertou.' : 'Você errou.'} Sua resposta: {item.respostaEnviada}</p>
                        <p>Resposta correta: {item.correta} · {selected.find(entry => entry.id === item.questaoId)?.options[item.correta]}</p>
                      </>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="button button-primary" onClick={() => start(single_id)}>
                {single_id ? 'Refazer questão' : 'Refazer simulado'}
              </button>
              <button type="button" className="text-link" onClick={() => set_step(-1)}>Voltar ao início</button>
            </>
          ) : (
            <>
              <h1>{single_id ? 'Finalizar questão' : 'Finalizar simulado'}</h1>
              {pending && <LoadingIndicator gif={gif} label="Corrigindo respostas…" />}
              {failed && <CollectionError name="o resultado" onRetry={finish} />}
              <button className="button button-primary" type="button" disabled={pending} onClick={finish}>
                {single_id ? 'Corrigir questão' : 'Corrigir simulado'}
              </button>
              <button className="text-link" type="button" disabled={pending} onClick={() => {
                set_failed(false)
                set_step(step - 1)
              }}>
                <ActionIcon name="left" /> Revisar resposta
              </button>
            </>
          )}
        </section>
      )}
    </main>
  )
}
