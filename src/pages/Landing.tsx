import { Link, useNavigate } from 'react-router-dom'
import { EVENT_TYPES, FAQ, MODES } from '../lib/data'
import { actions } from '../lib/store'

const STEPS = [
  {
    title: 'Crie a lista',
    text: 'Escolha a ocasião, dê um nome e uma cor. Se quiser, comece com sugestões de presentes prontas para editar.',
  },
  {
    title: 'Adicione os presentes',
    text: 'Para cada presente você decide: receber o valor em dinheiro, abrir uma vaquinha, mandar para uma loja ou deixar livre.',
  },
  {
    title: 'Compartilhe o link',
    text: 'Os convidados abrem a página, escolhem o presente e confirmam presença. Você acompanha tudo pelo painel.',
  },
]

const FOR_OWNER = [
  ['Criar não custa nada', 'Monte quantas listas quiser e compartilhe sem pagar.'],
  ['A lista com a sua cara', 'Cor, descrição, data e local aparecem na página dos convidados.'],
  ['Sugestões prontas', 'Cada tipo de evento vem com presentes sugeridos para você ajustar.'],
  ['Confirmação de presença', 'Saiba quem vai, com quantos acompanhantes, sem planilha.'],
  ['Modo surpresa', 'Esconda quem deu cada presente até a hora de abrir.'],
]

const FOR_GUEST = [
  ['Sem cadastro', 'Abriu o link, escolheu, pronto. Só pedimos o nome.'],
  ['Nada de presente repetido', 'O que já foi dado aparece marcado para todo mundo.'],
  ['Divide com os outros', 'Nas vaquinhas, cada um contribui com o valor que puder.'],
  ['Recado junto com o presente', 'Uma mensagem carinhosa chega ao dono da lista.'],
  ['Feito para o celular', 'A página abre direto do link recebido, sem instalar nada.'],
]

/** Prévia ilustrativa de uma lista sendo preenchida. */
function HeroPreview() {
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview__card">
        <div className="preview__head">
          <span className="preview__emoji">🏡</span>
          <div>
            <strong>Chá de casa nova da Bia</strong>
            <span>Sábado às 16h, 8 presentes</span>
          </div>
        </div>
        <ul className="preview__list">
          <li className="preview__row preview__row--taken preview__row--a">
            <span className="preview__thumb">🍳</span>
            <span className="preview__name">Jogo de panelas</span>
            <span className="preview__check">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </li>
          <li className="preview__row">
            <span className="preview__thumb">☕</span>
            <span className="preview__name">Cafeteira</span>
            <span className="preview__price">R$ 219</span>
          </li>
          <li className="preview__row preview__row--taken preview__row--b">
            <span className="preview__thumb">🧺</span>
            <span className="preview__name">Jogo de toalhas</span>
            <span className="preview__check">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </li>
          <li className="preview__row preview__row--pool">
            <span className="preview__thumb">🛋️</span>
            <span className="preview__name">
              Sofá da sala
              <span className="preview__bar"><span /></span>
            </span>
            <span className="preview__price">vaquinha</span>
          </li>
        </ul>
      </div>
      <div className="preview__note">
        <strong>Tia Regina</strong> deu o jogo de panelas
        <span>“Para muitos almoços de domingo!”</span>
      </div>
    </div>
  )
}

export default function Landing() {
  const navigate = useNavigate()

  function openDemo() {
    const demo = actions.ensureDemo()
    navigate(`/l/${demo.slug}`)
  }

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <h1>Sua lista de presentes, pronta em dois minutos.</h1>
            <p className="hero__lead">
              Junte presentes de qualquer loja, receba em dinheiro ou abra uma vaquinha. Depois é só
              mandar um link: cada convidado escolhe o seu e ninguém repete presente.
            </p>
            <div className="hero__actions">
              <Link to="/criar" className="btn btn--primary btn--large">
                Criar minha lista
              </Link>
              <button type="button" className="btn btn--ghost btn--large" onClick={openDemo}>
                Ver uma lista de exemplo
              </button>
            </div>
            <ul className="hero__chips" aria-label="Ocasiões mais comuns">
              {EVENT_TYPES.slice(0, 4).map((t) => (
                <li key={t.id}>
                  <Link to={`/criar?tipo=${t.id}`} className="chip">
                    <span aria-hidden="true">{t.emoji}</span> {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="section" id="como-funciona">
        <div className="container">
          <h2 className="section__title">Como funciona</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step__num" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <h2 className="section__title">Quatro jeitos de ganhar um presente</h2>
          <p className="section__lead">
            Você escolhe presente por presente, e pode misturar todos na mesma lista.
          </p>
          <ul className="tags">
            {MODES.map((m) => (
              <li key={m.id} className={`tag tag--${m.id}`}>
                <span className="tag__emoji" aria-hidden="true">{m.emoji}</span>
                <h3>{m.label}</h3>
                <p>{m.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section__title">Para qual ocasião é a sua lista?</h2>
          <p className="section__lead">Escolha uma para começar já com sugestões de presentes.</p>
          <ul className="occasions">
            {EVENT_TYPES.map((t) => (
              <li key={t.id}>
                <Link to={`/criar?tipo=${t.id}`} className="occasion">
                  <span aria-hidden="true">{t.emoji}</span>
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <h2 className="section__title">Bom para os dois lados</h2>
          <div className="sides">
            <div className="side">
              <h3>Para quem cria a lista</h3>
              <dl>
                {FOR_OWNER.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="side">
              <h3>Para quem vai presentear</h3>
              <dl>
                {FOR_GUEST.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="duvidas">
        <div className="container container--narrow">
          <h2 className="section__title">Dúvidas frequentes</h2>
          <div className="faq">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="container closing__inner">
          <h2>A festa já tem data? A lista fica pronta hoje.</h2>
          <Link to="/criar" className="btn btn--light btn--large">
            Criar minha lista
          </Link>
        </div>
      </section>
    </>
  )
}
