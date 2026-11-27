import ActionIcon from './ActionIcon.jsx'

const date_format = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'America/Sao_Paulo' })

function get_source_url(value) {
  if (!value) return null
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export default function ArticleContent({ content, heading: Heading, titleId: title_id }) {
  const source_url = get_source_url(content.sourceUrl)
  const publication = Date.parse(content.publishedAt)

  return (
    <>
      {content.image && <img src={content.image} alt="" onError={(event) => { event.currentTarget.hidden = true }} />}
      <p className="eyebrow">{content.category}</p>
      <Heading id={title_id}>{content.title}</Heading>
      {Number.isFinite(publication) && (
        <time className="reading-date" dateTime={content.publishedAt}>{date_format.format(publication)}</time>
      )}
      {content.body.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      {source_url && (
        <a className="text-link reading-source" href={source_url} target="_blank" rel="noopener noreferrer">
          {content.sourceLabel || 'Abrir notícia original'} <ActionIcon />
        </a>
      )}
    </>
  )
}
