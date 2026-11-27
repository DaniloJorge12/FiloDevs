import { newsPath } from '../services/navigation.js'
import ActionIcon from '../components/ActionIcon.jsx'
import { useState } from 'react'
import SiteLink from '../components/SiteLink.jsx'

const positions = [
  ['Sou a favor', 'Eu permitiria o uso de IA com orientação e transparência.'],
  ['Sou contra', 'Eu limitaria o uso de IA nas atividades que avaliam a escrita do estudante.'],
  ['Depende das condições', 'Eu decidiria conforme o objetivo da atividade e as regras combinadas com a turma.'],
]

export default function DebatePage({ article }) {
  const [position, set_position] = useState(0)

  return (
    <main className="container editorial-page debate-page">
      <p className="eyebrow">Debate da semana / Tecnologia e ética</p>
      <h1>IA na escola: ajuda ou atalho?</h1>
      <p className="editorial-intro">Escolha uma posição e compare as razões dos dois lados.</p>

      <section className="subject-situation">
        <h2>O dilema</h2>
        <p>
          Uma turma quer usar IA para planejar uma redação. Parte dos estudantes vê apoio ao aprendizado. Outra parte
          teme perder autoria. A escola deve permitir esse uso?
        </p>
      </section>

      <section className="debate-position" aria-labelledby="debate-position-title">
        <h2 id="debate-position-title">Qual posição você quer investigar?</h2>
        <div className="news-filters" role="group" aria-label="Posições do debate">
          {positions.map(([label], index) => (
            <button
              key={label}
              type="button"
              className="button button-light"
              aria-pressed={position === index}
              onClick={() => set_position(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="editorial-card" role="status">
          {positions[position][1]}
        </p>
      </section>

      <div className="debate-arguments">
        <section className="editorial-card">
          <h2>Razões para permitir</h2>
          <p>Sugestões podem ajudar a revisar um raciocínio ou a organizar o primeiro rascunho.</p>
          <p>Explicações em formatos diferentes podem ajudar estudantes com necessidades diversas.</p>
        </section>
        <section className="editorial-card">
          <h2>Razões para limitar</h2>
          <p>Respostas prontas podem esconder o que o estudante aprendeu.</p>
          <p>O acesso desigual às ferramentas pode afetar a avaliação. Dados pessoais também podem ficar expostos.</p>
        </section>
      </div>

      <section className="debate-conclusion">
        <h2>Uma proposta intermediária</h2>
        <p>
          Permitir ideias iniciais e revisão, pedir que o estudante declare quando usou IA e avaliar também os
          rascunhos.
        </p>
        <p>Que evidência faria você mudar de ideia?</p>
        <div className="debate-links">
          <SiteLink className="button button-primary" to="/biblioteca/etica">
            Revisitar Ética <ActionIcon />
          </SiteLink>
          {article && (
            <SiteLink className="text-link" to={newsPath(article)}>
              Ler matéria relacionada <ActionIcon />
            </SiteLink>
          )}
        </div>
      </section>
    </main>
  )
}
