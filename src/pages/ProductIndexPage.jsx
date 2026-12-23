import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { oikosProductsDb } from '../data/products.js'
import { useBrandProducts } from '../data/useBrandProducts.js'
import { Seo } from '../seo/Seo.jsx'
import { categoryPagePath, findCategoryPageByCategory } from '../data/catalogCategories.js'

// A plain HTML index of every product, grouped by brand and category.
// The catalog itself pages through products with JavaScript, so this page
// is what lets search engines (and visitors) reach every product page.
function groupByCategory(products) {
  const groups = new Map()
  for (const product of products) {
    const category = product.category || 'Інше'
    if (!groups.has(category)) groups.set(category, [])
    groups.get(category).push(product)
  }
  return [...groups.entries()]
}

function BrandSection({ id, brand, title, catalogPath, products }) {
  const groups = useMemo(() => groupByCategory(products ?? []), [products])

  return (
    <section className="product-index-brand" aria-labelledby={id}>
      <h2 id={id}>
        <Link to={catalogPath}>{title}</Link>
      </h2>
      {!products ? (
        <p className="product-index-loading">Завантаження списку товарів…</p>
      ) : (
        groups.map(([category, items]) => (
          <div key={category} className="product-index-group">
            <h3>
              {findCategoryPageByCategory(brand, category) ? (
                <Link to={categoryPagePath(findCategoryPageByCategory(brand, category))}>{category}</Link>
              ) : (
                category
              )}
              <span className="product-index-count"> ({items.length})</span>
            </h3>
            <ul>
              {items.map((product) => (
                <li key={product.id}>
                  <Link to={`/products/${encodeURIComponent(product.id)}/`}>{product.fullTitle}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  )
}

export default function ProductIndexPage() {
  const oracProducts = useBrandProducts('orac-decor')
  const eliteProducts = useBrandProducts('elite-decor')

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [])

  const total = oikosProductsDb.length + (oracProducts?.length ?? 0) + (eliteProducts?.length ?? 0)

  return (
    <section className="product-index">
      <Seo
        title="Усі товари: фарби OIKOS, ліпнина ORAC DECOR та ELITE DECOR"
        description="Повний список товарів Гільдії Декора: декоративні фарби та штукатурки OIKOS, ліпнина ORAC DECOR і ELITE DECOR — за брендами та категоріями, з посиланнями на кожен товар."
        canonicalPath="/katalog-tovariv/"
      />
      <div className="container">
        <h1 className="section-title">Усі товари</h1>
        <p className="product-index-intro">
          Повний список товарів за брендами та категоріями{oracProducts && eliteProducts ? ` — ${total} позицій` : ''}.
          Щоб шукати за назвою, фільтрувати чи сортувати за ціною, перейдіть у{' '}
          <Link to="/products/">каталог</Link>.
        </p>

        <BrandSection
          id="index-oikos"
          brand="oikos"
          title="Декоративні фарби та штукатурки OIKOS"
          catalogPath="/products/"
          products={oikosProductsDb}
        />
        <BrandSection
          id="index-orac"
          brand="orac-decor"
          title="Ліпнина ORAC DECOR"
          catalogPath="/products/orac-decor/"
          products={oracProducts}
        />
        <BrandSection
          id="index-elite"
          brand="elite-decor"
          title="Ліпнина ELITE DECOR"
          catalogPath="/products/elite-decor/"
          products={eliteProducts}
        />
      </div>
    </section>
  )
}
