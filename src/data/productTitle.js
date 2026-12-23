// Descriptive product titles, shared by the site (H1, <title>, JSON-LD) and
// the Google Shopping feed (scripts/lib/products.mjs), so both show Google
// the same name. A bare model code ("P 889", "Ottocento") tells a shopper
// nothing; Shopping listings lead with the product noun, then brand, model and
// size ("LED-карниз ELITE DECOR P 889 2000x100x50мм").

// Elite Decor's categories are plural section headings ("Молдинги",
// "Карнизи з орнаментом"); a title needs the singular product noun. Covers the
// PDF's whole section list, not only the categories that have photos today.
const ELITE_CATEGORY_SINGULAR = {
  'Молдинги': 'Молдинг',
  'Карнизи для LED-освітлення': 'LED-карниз',
  'Карнизи з орнаментом': 'Карниз',
  'Гладкі карнизи': 'Карниз',
  'Молдинги з орнаментом': 'Молдинг',
  'Гладкі молдинги': 'Молдинг',
  'Кутові елементи': 'Кутовий елемент',
  'Плінтуси': 'Плінтус',
  'Розетки': 'Розетка',
  'Дуги': 'Дуга',
  'Стельові плити': 'Стельова плита',
  'Стельові куполи': 'Стельовий купол',
  'Пілястри': 'Пілястра',
  'Колони': 'Колона',
  'Консолі': 'Консоль',
  'Орнаменти': 'Орнамент',
  'Ніші': 'Ніша',
  '3D Панелі': '3D-панель',
}

// ORAC's name_uk came from a partial machine translation of the Russian
// catalogue: some titles still start with Russian nouns, some are lowercase.
// (`\b` is ASCII-only in JS, so word ends are matched with (?!\p{L}).)
const ORAC_TITLE_FIXES = [
  [/^Угол(?!\p{L})/iu, 'Кут'],
  [/^Аксессуар(?!\p{L})/iu, 'Аксесуар'],
  [/^Полуоснование(?!\p{L})/iu, 'Напівоснова'],
  [/^Полукапітель(?!\p{L})/iu, 'Напівкапітель'],
  [/^Полуколона(?!\p{L})/iu, 'Напівколона'],
  [/^Потолочная плита(?!\p{L})/iu, 'Стельова плита'],
  [/Клей для полиуретана/iu, 'Клей для поліуретану'],
  [/Шпаклевка Декофиллер/iu, 'Шпаклівка Декофіллер'],
  [/^LED Профиль(?!\p{L})/iu, 'LED-профіль'],
  [/^LED Карниз(?!\p{L})/iu, 'LED-карниз'],
  [/ с орнаментом(?!\p{L})/iu, ' з орнаментом'],
  [/(?<!\p{L})цвет белый(?!\p{L})/iu, 'колір білий'],
  [/(?<!\p{L})Orac\s+decor(?!\p{L})/iu, 'Orac Decor'],
]

// Cyrillic look-alikes typed into a few Latin model codes ("С 131").
const CYRILLIC_TO_LATIN = { А: 'A', В: 'B', С: 'C', Е: 'E', Н: 'H', К: 'K', М: 'M', О: 'O', Р: 'P', Т: 'T', Х: 'X' }

function capitalize(value) {
  return value ? value[0].toLocaleUpperCase('uk') + value.slice(1) : value
}

function dimensionNumber(value) {
  const match = String(value ?? '').match(/[\d]+(?:[.,]\d+)?/)
  return match ? match[0].replace(',', '.') : ''
}

// "2000x79x52мм" / "⌀1010x65мм", from the product's own characteristics.
function buildDimensionsCompact(characteristics) {
  if (!characteristics || Array.isArray(characteristics)) return ''

  if (characteristics.diameter) {
    const diameter = dimensionNumber(characteristics.diameter)
    const height = dimensionNumber(characteristics.height)
    if (!diameter) return ''
    return height ? `⌀${diameter}x${height}мм` : `⌀${diameter}мм`
  }

  const parts = [
    dimensionNumber(characteristics.length),
    dimensionNumber(characteristics.width),
    dimensionNumber(characteristics.height),
    dimensionNumber(characteristics.depth),
  ].filter(Boolean)

  return parts.length ? `${parts.join('x')}мм` : ''
}

export function normalizeOracTitle(name) {
  let title = String(name ?? '').replace(/\s+/g, ' ').trim()
  for (const [pattern, replacement] of ORAC_TITLE_FIXES) title = title.replace(pattern, replacement)
  return capitalize(title)
}

// "HCR 517-3 кутовий елемент" -> model "HCR 517-3", noun "кутовий елемент".
function splitEliteName(name) {
  const value = String(name ?? '')
    .trim()
    .replace(/^[АВСЕНКМОРТХ]+(?=[\s\d])/, (letters) => [...letters].map((ch) => CYRILLIC_TO_LATIN[ch]).join(''))
  const match = value.match(/^(.*?\d[\w/-]*)\s+([а-яіїєґ'][а-яіїєґ' -]*)$/i)
  return match ? { model: match[1], noun: match[2] } : { model: value, noun: '' }
}

function normalizeBrand(brand) {
  const key = String(brand ?? '').toLowerCase().replace(/\s+/g, '-')
  if (key === 'orac-decor') return 'ORAC DECOR'
  if (key === 'elite-decor') return 'ELITE DECOR'
  return 'OIKOS'
}

/**
 * @param {object} p
 * @param {string} p.brand          'oikos' | 'orac-decor' | 'elite-decor' (or 'OIKOS' etc.)
 * @param {string} p.name           raw name (ORAC: name_uk)
 * @param {string} [p.kind]         OIKOS product type ("Декоративна фарба")
 * @param {string} [p.category]
 * @param {object} [p.characteristics]  raw Elite characteristics (length/width/height…)
 * @param {string} [p.volume]       pack size to append (feed lists the cheapest one)
 */
export function buildProductTitle({ brand, name, kind, category, characteristics, volume }) {
  const brandName = normalizeBrand(brand)

  // ORAC's name_uk is already descriptive ("Карниз гладкий Orac Decor C332").
  if (brandName === 'ORAC DECOR') return normalizeOracTitle(name)

  if (brandName === 'ELITE DECOR') {
    const { model, noun } = splitEliteName(name)
    const descriptor = noun ? capitalize(noun) : ELITE_CATEGORY_SINGULAR[category] || category
    return [descriptor, brandName, model, buildDimensionsCompact(characteristics)].filter(Boolean).join(' ')
  }

  // OIKOS: the product's own type is more specific than its section.
  return [kind || category, brandName, String(name ?? '').trim(), volume].filter(Boolean).join(' ')
}

/**
 * Manufacturer part number for the feed's g:mpn and JSON-LD `mpn`: the model
 * code shoppers search by. ORAC: the code after "Orac Decor" in the name
 * ("C332", "SX162-RAL9003"); ELITE: the catalogue `article` ("P889"), with
 * " Flexi" for the flexible version, which shares the rigid one's article.
 * OIKOS products have no model code, so none is invented for them.
 */
export function buildMpn({ brand, name, article }) {
  const brandName = normalizeBrand(brand)

  if (brandName === 'ORAC DECOR') {
    return String(name ?? '').match(/Orac\s*Decor\s+(\S+)/i)?.[1]?.toUpperCase() ?? ''
  }

  if (brandName === 'ELITE DECOR') {
    const code = String(article ?? '').trim()
    if (!code) return ''
    return /\bflexi?\b/i.test(String(name ?? '')) ? `${code} Flexi` : code
  }

  return ''
}
