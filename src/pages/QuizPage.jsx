import ActionIcon from '../components/ActionIcon.jsx'
import { useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'
import { quiz_questions as questions } from '../data/placeholders.js'

export default function QuizPage() {
  const [step, set_step] = useState(-1)
  const [answers, set_answers] = useState([])
  const question = questions[step]

  function start() {
    set_answers([])
    set_step(0)
  }

  function choose(index) {
    set_answers((current) => {
      const next = [...current]
      next[step] = index
      return next
    })
    set_step(step + 1)
  }

  return (
    <main className="container editorial-page quiz-page">
      <p className="eyebrow">Simulado / Filosofia</p>
      {step < 0 ? (
        <>
          <h1>
            Pense. Escolha.
            <br />
            Aprenda de novo.
          </h1>
          <p className="editorial-intro">Questões de ética, argumentação e política.</p>
          <section className="subject-situation">
            <h2>3 questões · 8 minutos sugeridos</h2>
            <p>Cada resposta leva à próxima questão. Você pode voltar e alterar uma resposta.</p>
            <button className="button button-primary" type="button" onClick={start}>
              Começar simulado <ActionIcon />
            </button>
          </section>
          <SiteLink className="text-link related-link" to="/biblioteca">
            Revisar conceitos antes <ActionIcon />
          </SiteLink>
        </>
      ) : question ? (
        <section key={step} className="quiz-step content-enter">
          <h1>
            Questão {step + 1} de {questions.length}
          </h1>
          <progress value={step + 1} max={questions.length} aria-label="Progresso do simulado" />
          <h2>{question.prompt}</h2>
          <div className="quiz-choices">
            {question.options.map((option, index) => (
              <button
                key={option}
                className="editorial-card"
                type="button"
                onClick={() => choose(index)}
                aria-pressed={answers[step] === index}
              >
                {String.fromCharCode(65 + index)} · {option}
              </button>
            ))}
          </div>
          <button className="text-link" type="button" onClick={() => set_step(step - 1)}>
            <ActionIcon name="left" /> {step === 0 ? 'Sair do simulado' : 'Questão anterior'}
          </button>
        </section>
      ) : (
        <section className="quiz-step content-enter">
          <h1>Seu resultado</h1>
          <p>
            {questions.filter((item, index) => item.correct === answers[index]).length} de {questions.length} respostas
            corretas.
          </p>
          <div className="quiz-choices">
            {questions.map((item, index) => (
              <div className="editorial-card" key={item.prompt}>
                <h2>Questão {index + 1}</h2>
                <p>
                  {answers[index] === item.correct ? 'Resposta correta. ' : 'Resposta correta: '}
                  {item.options[item.correct]}
                </p>
              </div>
            ))}
          </div>
          <button type="button" className="button button-primary" onClick={start}>
            Refazer simulado
          </button>
        </section>
      )}
    </main>
  )
}
