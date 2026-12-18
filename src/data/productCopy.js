import { categoryPagePath, findCategoryPage, findCategoryPageByCategory } from './catalogCategories.js'

// "Про товар" text and "Схожі товари" for product pages.
//
// Everything here is built only from the product's own data (category,
// collection, article, sizes, base, finish, packaging…) plus short, general
// facts about the category — nothing is invented per product. The point is
// that each page says something specific about *its* product instead of
// the same template sentence repeated on hundreds of pages.

const BRAND_NAMES = { oikos: 'OIKOS', 'orac-decor': 'ORAC DECOR', 'elite-decor': 'ELITE DECOR' }

// Straight profiles sold in planks, for which a quantity estimate makes sense.
const LINEAR_CATEGORIES = new Set([
  'Карнизи',
  'Молдинги',
  'Підлоговий плінтус',
  'Приховане освітлення',
  'Карнизи з орнаментом',
  'Гладкі карнизи',
  'Карнизи для LED-освітлення',
  'Молдинги з орнаментом',
  'Гладкі молдинги',
  'Плінтуси',
])

// What one item of each category is called in a sentence.
const CATEGORY_NOUNS = {
  'Карнизи з орнаментом': 'стельовий карниз з орнаментом',
  'Гладкі карнизи': 'гладкий стельовий карниз',
  'Карнизи для LED-освітлення': 'карниз для LED-освітлення',
  'Стельові куполи': 'стельовий купол',
  'Кутові елементи': 'кутовий елемент',
  'Молдинги з орнаментом': 'молдинг з орнаментом',
  'Гладкі молдинги': 'гладкий молдинг',
  Молдинги: 'молдинг',
  Плінтуси: 'плінтус',
  Розетки: 'стельова розетка',
  '3D Панелі': '3D-панель',
}

const OIKOS_USAGE = {
  'Внутрішній декор — Фактурні декоративні фарби': 'Це декоративне покриття для внутрішніх стін.',
  "Інтер'єрні фарби": 'Матеріал призначений для внутрішніх робіт.',
  "Екстер'єрні фарби": 'Матеріал призначений для зовнішніх поверхонь — фасадів і зовнішніх стін.',
  'Novalis Ecoenamel': 'Належить до лінійки Novalis Ecoenamel — екологічних покриттів для дерева, металу та кераміки.',
}

const FLEX_RE = /\s+flexi?$/i

function lowerFirst(text) {
  return text ? text.charAt(0).toLowerCase() + text.slice(1) : text
}

function sizeOf(product, key) {
  return product.characteristics?.find((item) => item.key === key)?.value ?? ''
}

function millimetres(value) {
  const number = Number.parseFloat(String(value).replace(',', '.'))
  return Number.isFinite(number) && number > 0 ? number : null
}

function joinList(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} та ${items[items.length - 1]}`
}

function sizeSentence(product) {
  const parts = ['length', 'diameter', 'width', 'height', 'depth']
    .map((key) => {
      const item = product.characteristics?.find((c) => c.key === key)
      return item ? `${item.label.toLowerCase()} ${item.value}` : null
    })
    .filter(Boolean)
  return parts.length ? `Розміри за даними виробника: ${parts.join(', ')}.` : ''
}

function quantitySentence(product) {
  if (!LINEAR_CATEGORIES.has(product.category)) return ''
  const lengthMm = millimetres(sizeOf(product, 'length'))
  if (!lengthMm || lengthMm < 500) return ''
  const lengthM = lengthMm / 1000
  const perimeter = 16
  const planks = Math.ceil(perimeter / lengthM)
  const lengthLabel = Number.isInteger(lengthM) ? `${lengthM} м` : `${lengthM.toLocaleString('uk-UA')} м`
  return (
    `Довжина однієї планки — ${lengthLabel}, тож, наприклад, для кімнати з периметром ${perimeter} м ` +
    `знадобиться ${planks} шт. На підрізування кутів зазвичай додають ще 10–15 %. ` +
    'Точну кількість під ваше приміщення допоможемо порахувати безкоштовно.'
  )
}

// The rigid ↔ flexible pair of an ELITE DECOR profile ("C 1001" ↔ "C 1001 Flex").
export function findFlexCounterpart(product, pool) {
  if (product.brand !== 'elite-decor' || !pool) return null
  const isFlex = FLEX_RE.test(product.title)
  const base = product.title.replace(FLEX_RE, '').trim()
  return (
    pool.find((other) => {
      if (other.id === product.id || other.subcategory !== product.subcategory) return false
      const otherIsFlex = FLEX_RE.test(other.title)
      return otherIsFlex !== isFlex && other.title.replace(FLEX_RE, '').trim() === base
    }) ?? null
  )
}

function eliteParagraphs(product, counterpart) {
  const noun = CATEGORY_NOUNS[product.category] ?? 'профіль'
  const collection = product.subcategory
  const isFlex = FLEX_RE.test(product.title)
  const intro =
    `${product.title} — ${noun} ELITE DECOR` +
    (collection ? ` з колекції ${collection}` : '') +
    (product.article ? `, артикул ${product.article}` : '') +
    '. ' +
    sizeSentence(product)

  const paragraphs = [intro.trim()]

  if (isFlex) {
    paragraphs.push(
      'Це гнучка версія профілю: її використовують на вигнутих стінах, арках, колонах та інших заокруглених поверхнях.' +
        (counterpart ? ` Для прямих ділянок є звичайна жорстка версія — ${counterpart.title}.` : ''),
    )
  } else if (counterpart) {
    paragraphs.push(
      `Для вигнутих стін і арок цей профіль випускається також у гнучкій версії — ${counterpart.title}.`,
    )
  }

  const categoryPage = findCategoryPageByCategory('elite-decor', product.category)
  if (categoryPage?.intro?.[0]) paragraphs.push(categoryPage.intro[0])

  paragraphs.push(
    'Виріб виготовлений з поліуретану: він легкий, не боїться вологи й легко фарбується водно-дисперсійними фарбами у будь-який колір.',
  )
  const quantity = quantitySentence(product)
  if (quantity) paragraphs.push(quantity)
  return paragraphs
}

function oracParagraphs(product) {
  const paragraphs = []
  const size = sizeSentence(product)
  if (size) paragraphs.push(`${product.title} — розділ «${product.category}» каталогу ORAC DECOR. ${size}`)
  const quantity = quantitySentence(product)
  if (quantity) paragraphs.push(quantity)
  return paragraphs
}

function oikosParagraphs(product) {
  const kind = product.kind ? lowerFirst(product.kind) : 'матеріал'
  const first = [`${product.title} — ${kind} OIKOS.`]
  if (OIKOS_USAGE[product.category]) first.push(OIKOS_USAGE[product.category])
  if (product.base) first.push(`Основа: ${lowerFirst(product.base)}.`)
  if (product.finish?.length) {
    first.push(
      product.finish.length === 1
        ? `Фініш: ${product.finish[0]}.`
        : `Можливі варіанти фінішу: ${joinList(product.finish)}.`,
    )
  }

  const second = []
  const volumes = [...new Set((product.priceVariants ?? []).map((v) => v.volume).filter(Boolean))]
  if (volumes.length) {
    second.push(volumes.length === 1 ? `Фасовка: ${volumes[0]}.` : `Фасовки: ${joinList(volumes)}.`)
  }
  if (product.textures?.length > 1) second.push(`Доступно ${product.textures.length} варіантів текстури.`)
  const colors = product.colors?.length || product.colorsCount || 0
  if (colors > 1) second.push(`У палітрі ${colors} кольорів.`)
  if (product.eco) second.push('Позначений як екологічний матеріал.')

  const paragraphs = [first.join(' ')]
  if (second.length) paragraphs.push(second.join(' '))
  if (product.category === 'Внутрішній декор — Фактурні декоративні фарби') {
    paragraphs.push(
      'Гільдія Декора — сертифікований аплікатор OIKOS: окрім продажу матеріалу, ми можемо нанести це покриття у Києві та області.',
    )
  }
  return paragraphs
}

// Returns { paragraphs: string[], categoryLink: { to, label } | null }.
export function buildProductCopy(product, pool) {
  let paragraphs = []
  if (product.brand === 'elite-decor') {
    paragraphs = eliteParagraphs(product, findFlexCounterpart(product, pool))
  } else if (product.brand === 'orac-decor') {
    paragraphs = oracParagraphs(product)
  } else {
    paragraphs = oikosParagraphs(product)
  }

  const brandName = BRAND_NAMES[product.brand] ?? ''
  const categoryPage = findCategoryPageByCategory(product.brand, product.category)
  const collectionPage =
    product.brand === 'elite-decor' ? findCategoryPage('elite-decor', slugOfCollection(product.subcategory)) : null

  const links = []
  if (categoryPage) links.push({ to: categoryPagePath(categoryPage), label: `${categoryPage.name} ${brandName}` })
  if (collectionPage) links.push({ to: categoryPagePath(collectionPage), label: collectionPage.name })
  return { paragraphs: paragraphs.filter(Boolean), links }
}

function slugOfCollection(collection) {
  return String(collection ?? '').toLowerCase().replace(/\s+/g, '-')
}

// Up to `limit` products from the same category (and, for ELITE DECOR, the
// same collection), closest to this product in catalog order.
export function getSimilarProducts(product, pool, limit = 8) {
  if (!pool?.length) return []
  const index = pool.findIndex((p) => p.id === product.id)
  return pool
    .map((p, i) => ({ p, distance: Math.abs(i - index) }))
    .filter(
      ({ p }) =>
        p.id !== product.id &&
        p.category === product.category &&
        (product.brand !== 'elite-decor' || p.subcategory === product.subcategory),
    )
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map(({ p }) => p)
}
