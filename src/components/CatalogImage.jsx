export default function CatalogImage({ item, type }) {
  return (
    <div className={`catalog-image catalog-image-${type}`}>
      {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span aria-hidden="true">{item.title[0]}</span>}
    </div>
  )
}
