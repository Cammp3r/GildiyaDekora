import dtb from '../../dtb.json'
import fallbackImage from '../logos/logo.png'
import { buildMpn, buildProductTitle, normalizeOracTitle } from './productTitle.js'

export const PRIVATBANK_EUR_TO_UAH = 51.95

function toArray(value) {
  return Array.isArray(value) ? value : []
}

function toNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback
  const num = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(num) ? num : fallback
}

function toUah(price, currency) {
  const num = toNumber(price)
  if (num === null) return null
  return currency === 'EUR' ? Math.round(num * PRIVATBANK_EUR_TO_UAH) : num
}

function normalizeVolume(volume) {
  const value = String(volume ?? '').trim()
  if (!value) return ''

  const compact = value
    .replace(/\s+/g, ' ')
    .replace(/^([A-Za-z]+)\.\s*/i, '$1 ')
    .replace(/^([A-Za-z]+)(?=\d)/i, '$1 ')
    .trim()

  // "LT. 1" / "KG.20" (unit first) or "0,5 KG" / "14L" (amount first).
  const unitFirst = compact.match(/^([A-Za-z]+)\s*([0-9]+(?:[,.][0-9]+)?)$/)
  const amountFirst = compact.match(/^([0-9]+(?:[,.][0-9]+)?)\s*([A-Za-z]+)$/)
  if (!unitFirst && !amountFirst) return value

  const unit = (unitFirst ? unitFirst[1] : amountFirst[2]).toUpperCase()
  const amount = (unitFirst ? unitFirst[2] : amountFirst[1]).replace('.', ',')
  const units = {
    KG: 'кг',
    GR: 'г',
    G: 'г',
    LT: 'л',
    L: 'л',
    ML: 'мл',
  }

  return units[unit] ? `${amount} ${units[unit]}` : value
}

function normalizeVariantTitle(title, rawVolume, volume) {
  const value = String(title ?? '').trim()
  if (!value) return volume
  const raw = String(rawVolume ?? '').trim()
  if (!raw || !volume) return value
  return value.replace(raw, volume).replace(/\s+/g, ' ').trim()
}

function normalizeColors(colors) {
  return toArray(colors)
    .filter(Boolean)
    .map((color) => {
      if (typeof color === 'string') return { code: color, img: '' }
      return {
        code: color.code ?? color.name ?? '',
        img: color.img ?? '',
      }
    })
    .filter((c) => Boolean(c.code) || Boolean(c.img))
}

function normalizeTextures(textures) {
  return toArray(textures)
    .filter(Boolean)
    .map((texture) => {
      if (typeof texture === 'string') return { name: texture, url: '' }
      return {
        name: texture.name ?? '',
        url: texture.url ?? '',
      }
    })
    .filter((t) => Boolean(t.name) || Boolean(t.url))
}

function upgradeOracImageUrl(url) {
  return String(url ?? '')
    .trim()
    .replace('/image/cache/catalog/', '/image/catalog/')
    .replace(/-\d+x\d+(?=\.[a-z]{3,4}(?:$|\?))/i, '')
}

function getImageArea(url) {
  const match = String(url ?? '').match(/-(\d+)x(\d+)(?=\.[a-z]{3,4}(?:$|\?))/i)
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[1]) * Number(match[2])
}

function normalizePhotos(photos, brand = '') {
  const normalized = toArray(photos).filter((p) => typeof p === 'string' && p.trim().length > 0)
  if (brand !== 'orac-decor') return normalized

  const upgraded = normalized.map(upgradeOracImageUrl)
  return [...new Set(upgraded)].sort((a, b) => getImageArea(b) - getImageArea(a))
}

const ORAC_CHARACTERISTIC_LABELS = {
  length: 'Довжина',
  height: 'Висота',
  width: 'Ширина',
  material: 'Матеріал',
  country: 'Країна-виробник',
}

const ORAC_CHARACTERISTIC_ORDER = ['length', 'height', 'width', 'material', 'country']

function normalizeOracCharacteristics(characteristics) {
  if (!characteristics || typeof characteristics !== 'object') return []

  return ORAC_CHARACTERISTIC_ORDER.map((key) => {
    const rawValue = String(characteristics[key] ?? '').trim()
    if (!rawValue) return null
    const value =
      ['length', 'height', 'width'].includes(key) && !/\bмм\b/i.test(rawValue)
        ? `${rawValue} мм`
        : rawValue
    return { key, label: ORAC_CHARACTERISTIC_LABELS[key], value }
  }).filter(Boolean)
}

const ELITE_CHARACTERISTIC_LABELS = {
  length: 'Довжина',
  height: 'Висота',
  width: 'Ширина',
  depth: 'Глибина',
  diameter: 'Діаметр',
  dimensions: 'Габарити',
  material: 'Матеріал',
}

const ELITE_CHARACTERISTIC_ORDER = ['length', 'diameter', 'height', 'width', 'depth', 'dimensions', 'material']

function normalizeEliteCharacteristics(characteristics) {
  if (!characteristics || typeof characteristics !== 'object') return []

  return ELITE_CHARACTERISTIC_ORDER.map((key) => {
    const value = String(characteristics[key] ?? '').trim()
    return value ? { key, label: ELITE_CHARACTERISTIC_LABELS[key], value } : null
  }).filter(Boolean)
}

function normalizePriceVariants(variants, currency = '') {
  return toArray(variants)
    .filter(Boolean)
    .map((variant, index) => {
      const rawVolume = variant.volume ?? ''
      const volume = normalizeVolume(rawVolume)
      const variantCurrency = variant.price_currency ?? currency
      const price = toUah(variant.price, variantCurrency)
      const eurPrice = variantCurrency === 'EUR' ? toNumber(variant.price) : null

      return {
        id: `${index}-${variant.title ?? variant.name ?? rawVolume}`,
        title: normalizeVariantTitle(variant.title ?? variant.name ?? '', rawVolume, volume),
        volume,
        price,
        eurPrice,
      }
    })
    .filter((variant) => {
      const price = Number(variant.price)
      return variant.volume && Number.isFinite(price) && price > 0
    })
    .sort((a, b) => Number(a.price) - Number(b.price))
}

const OIKOS_PRIMERS = new Set([
  'il primer', 'multifund', 'crilux', 'flexigrap', 'fondo murales', 'il pigmentato',
  'neofix', 'blankor', 'neokryll', 'decorsil primer', 'decorsil primer pigmentato',
  'ecofondo riempitivo', 'aggrappante ecologico', 'antiruggine ecologico',
])
const OIKOS_WAXES = new Set(['cera per stucco'])
const OIKOS_VARNISHES = new Set([
  'finitura autolucidante', 'protettivo per stucco e marmorino',
  'ecoprotettivo legno', 'ecoprotettivo parquet', 'ecoprotettivo ferro',
  'ecoimpregnante legno', 'watins lux', 'igrolux', 'turapori ecologico',
])

function detectOikosProductType(name) {
  const n = name.toLowerCase()
  if (OIKOS_PRIMERS.has(n)) return 'primer'
  if (OIKOS_WAXES.has(n)) return 'wax'
  if (OIKOS_VARNISHES.has(n)) return 'varnish'
  return 'paint'
}

function mapProduct(product, { brand = 'oikos', category, subcategory, sectionId }) {
  const photos = normalizePhotos(product.photos, brand)
  const technicalPhotos = normalizePhotos(product.technical_photos ?? product.technicalPhotos, brand)
  const colors = normalizeColors(product.colors)
  const textures = normalizeTextures(product.textures)
  const primaryImage =
    photos[0] || colors.find((c) => c.img)?.img || product.image || fallbackImage

  const priceCurrency = product.price_currency ?? ''
  const price =
    product.price_m2 ??
    product.pricePerM2 ??
    product.price_per_m2 ??
    product.price ??
    null
  const priceVariants = normalizePriceVariants(
    product.price_variants ?? product.priceVariants,
    priceCurrency
  )
  const convertedPrice = priceVariants.length
    ? Math.min(...priceVariants.map((variant) => Number(variant.price)))
    : toUah(price, priceCurrency)

  const title =
    brand === 'orac-decor'
      ? normalizeOracTitle(product.name_uk ?? product.name ?? '')
      : (product.name ?? '')
  // Bare names ("P 889", "Ottocento") stay as the short card label; the
  // product page, <title> and JSON-LD use the descriptive one, same as the feed.
  const fullTitle = buildProductTitle({
    brand,
    name: title,
    kind: product.type,
    category,
    characteristics: product.characteristics,
  })
  const description =
    brand === 'orac-decor'
      ? (product.description_uk ?? product.desc ?? product.description ?? '')
      : (product.desc ?? product.description ?? '')

  return {
    id: String(product.id ?? product.url ?? product.name),
    title,
    fullTitle,
    mpn: buildMpn({ brand, name: title, article: product.article }),
    article: product.article ?? '',
    kind: product.type ?? '',
    brand,
    category,
    subcategory,
    description,
    image: primaryImage,
    photos,
    technicalPhotos,
    colors,
    textures,
    characteristics:
      brand === 'orac-decor'
        ? normalizeOracCharacteristics(product.characteristics)
        : brand === 'elite-decor'
          ? normalizeEliteCharacteristics(product.characteristics)
          : [],
    unitPrice: convertedPrice,
    price: convertedPrice,
    eurPrice: priceCurrency === 'EUR' ? toNumber(price) : null,
    priceCurrency: 'UAH',
    priceSource: product.price_source ?? '',
    priceVariants,
    originalPriceCurrency: priceCurrency,
    exchangeRate: priceCurrency === 'EUR' ? PRIVATBANK_EUR_TO_UAH : null,
    finish: toArray(product.finish),
    base: product.base ?? '',
    effect: product.effect ?? '',
    url: product.url ?? '',
    eco: Boolean(product.eco),
    washable: Boolean(product.washable),
    formaldehydeFree: Boolean(product.formaldehyde_free),
    colorsCount: product.colors_count ?? product.colorsCount ?? null,
    colorsNote: product.colors_note ?? '',
    colorsCollection: product.colors_collection ?? product.colorsCollection ?? '',
    colorCollection: product.color_collection ?? '',
    colorCollectionUrl: product.color_collection_url ?? '',
    versions: toArray(product.versions),
    note: product.note ?? '',
    sectionId: sectionId ?? '',
    tags: toArray(product.tags),
    productType: brand === 'oikos' ? detectOikosProductType(title) : 'paint',
  }
}

function transformOikosData() {
  const products = []
  toArray(dtb.sections).forEach((section) => {
    const categoryName = section.title ?? section.id ?? ''

    if (Array.isArray(section.products) && section.products.length > 0) {
      section.products.forEach((product) => {
        products.push(
          mapProduct(product, {
            brand: 'oikos',
            category: categoryName,
            subcategory: product.subcategory ?? '',
            sectionId: section.id,
          })
        )
      })
      return
    }

    if (Array.isArray(section.subcategories) && section.subcategories.length > 0) {
      section.subcategories.forEach((subCategory) => {
        toArray(subCategory.products).forEach((product) => {
          products.push(
            mapProduct(product, {
              brand: 'oikos',
              category: categoryName,
              subcategory: subCategory.name ?? '',
              sectionId: section.id,
            })
          )
        })
      })
    }
  })
  return products
}

function transformOracData(oracDecor) {
  const products = []
  toArray(oracDecor.sections).forEach((section) => {
    const categoryName = section.title_uk ?? section.title ?? section.id ?? ''
    if (Array.isArray(section.products) && section.products.length > 0) {
      section.products.forEach((product) => {
        products.push(
          mapProduct(product, {
            brand: 'orac-decor',
            category: categoryName,
            subcategory: product.subcategory ?? '',
            sectionId: section.id,
          })
        )
      })
    }
  })
  return products
}

function transformEliteData(eliteDecor) {
  const products = []
  toArray(eliteDecor.sections).forEach((section) => {
    const categoryName = section.title_uk ?? section.title ?? section.id ?? ''
    toArray(section.products).forEach((product) => {
      products.push(mapProduct(product, {
        brand: 'elite-decor',
        category: product.category ?? categoryName,
        subcategory: product.collection ?? '',
        sectionId: section.id,
      }))
    })
  })
  return products
}

// OIKOS products — bundled synchronously (small, ~200KB)
export const oikosProductsDb = transformOikosData()

// productsDb starts with OIKOS only; updated when ORAC loads
export let productsDb = oikosProductsDb

// ORAC DECOR — lazy dynamic import (separate ~1.2MB chunk, loads on demand)
let _oracCache = null
let _oracPromise = null
let _eliteCache = null
let _elitePromise = null

export function loadOracDecorProducts() {
  if (_oracCache) return Promise.resolve(_oracCache)
  if (!_oracPromise) {
    _oracPromise = import('../../orac_decor.json')
      .then((m) => {
        _oracCache = transformOracData(m.default)
        productsDb = [...oikosProductsDb, ..._oracCache]
        return _oracCache
      })
  }
  return _oracPromise
}

export function loadEliteDecorProducts() {
  if (_eliteCache) return Promise.resolve(_eliteCache)
  if (!_elitePromise) {
    _elitePromise = import('../../elite_decor.json').then((m) => {
      _eliteCache = transformEliteData(m.default)
      productsDb = [...oikosProductsDb, ...(_oracCache ?? []), ..._eliteCache]
      return _eliteCache
    })
  }
  return _elitePromise
}

// Synchronous access to already-loaded brand data (null until loaded), so
// pages can render the products on their very first render when main.jsx
// has preloaded them — no "Завантаження…" flash, no layout shift.
export function getLoadedBrandProducts(brand) {
  if (brand === 'orac-decor') return _oracCache
  if (brand === 'elite-decor') return _eliteCache
  return null
}

export function loadBrandProducts(brand) {
  if (brand === 'orac-decor') return loadOracDecorProducts()
  if (brand === 'elite-decor') return loadEliteDecorProducts()
  return Promise.resolve(null)
}

export function isOracProduct(id) {
  return String(id).startsWith('orac-')
}

export function isEliteProduct(id) {
  return String(id).startsWith('elite-')
}
