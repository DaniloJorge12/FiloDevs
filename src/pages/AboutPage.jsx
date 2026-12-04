import SiteLink from '../components/SiteLink.jsx'
import about_gif from '../assets/grupo-inteiro.gif'
import './discover.css'

export default function AboutPage() {
  return (
    <main className="container editorial-page catalog-page about-page">
      <section className="about-layout content-enter">
        <div className="about-copy">
          <h1>A Filosofia começa com uma pergunta.</h1>
          <p>O FiloDevs é um Projeto Integrador do SENAI Valinhos. Criamos este espaço para quem quer conhecer a Filosofia, revisitar ideias e fazer conexões com o que acontece no dia a dia.</p>
          <p>Reunimos obras, filósofos, notícias e aulas em um só lugar. Você também pode praticar com simulados, pesquisar com a Maju e descobrir onde a Filosofia aparece no mundo do trabalho.</p>
        </div>
        <figure className="about-media">
          <img src={about_gif} alt="Uma foto do nosso grupo em movimento" />
        </figure>
      </section>
    </main>
  )
}
