import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { getBuildEurRate } from './exchange-rate.mjs'
import { buildMpn, buildProductTitle } from '../../src/data/productTitle.js'

let eurToUah

// Google product taxonomy IDs (https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt)
const GOOGLE_PRODUCT_CATEGORY_BY_BRAND = {
  OIKOS: '1361', // Hardware > Building Consumables > Painting Consumables > Paint
  'ORAC DECOR': '7112', // Hardware > Building Materials > Molding
  'ELITE DECOR': '7112', // Hardware > Building Materials > Molding
}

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
  return currency === 'EUR' ? Math.round(num * eurToUah) : num
}

export function stripHtml(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function absoluteUrl(url, siteUrl) {
  const value = String(url ?? '').trim()
  if (!value) return `${siteUrl}/logo-transparent.png`
  if (/^https?:\/\//i.test(value)) return value
  return `${siteUrl}/${value.replace(/^\/+/, '')}`
}

export function productUrl(id, siteUrl) {
  return `${siteUrl}/products/${encodeURIComponent(id)}/`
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

function normalizePriceVariants(variants, currency = '') {
  return toArray(variants)
    .filter(Boolean)
    .map((variant, index) => {
      const rawVolume = variant.volume ?? ''
      const volume = normalizeVolume(rawVolume)
      const variantCurrency = variant.price_currency ?? currency
      const price = toUah(variant.price, variantCurrency)

      return {
        id: `${index}-${variant.title ?? variant.name ?? rawVolume}`,
        title: normalizeVariantTitle(variant.title ?? variant.name ?? '', rawVolume, volume),
        volume,
        price,
        eurPrice: variantCurrency === 'EUR' ? toNumber(variant.price) : null,
      }
    })
    .filter((variant) => {
      const price = Number(variant.price)
      return variant.volume && Number.isFinite(price) && price > 0
    })
}

function getPrimaryImage(product) {
  const photos = toArray(product.photos).filter(Boolean)
  if (photos[0]) return photos[0]

  const colorImage = toArray(product.colors).find((color) => color?.img)?.img
  return colorImage || product.image || '/logo-transparent.png'
}

function cheapestVariant(priceVariants) {
  return priceVariants.reduce(
    (min, variant) => (!min || Number(variant.price) < Number(min.price) ? variant : min),
    null,
  )
}

// Catalogue sizes are in millimetres ("2000" / "2000 мм"); Google's
// product_length/width/height accept only cm or in, between 1 and 3000.
function toCentimetres(value) {
  const mm = Number(String(value ?? '').replace(',', '.').match(/\d+(?:\.\d+)?/)?.[0])
  if (!Number.isFinite(mm) || mm <= 0) return ''
  const cm = Math.round(mm) / 10
  return cm >= 1 && cm <= 3000 ? `${cm} cm` : ''
}

function buildDimensions(characteristics) {
  const c = characteristics ?? {}
  return {
    length: toCentimetres(c.length),
    width: toCentimetres(c.width),
    height: toCentimetres(c.height),
  }
}

function mapProduct(product, { brand, category, subcategory }, siteUrl) {
  const id = String(product.id ?? product.url ?? product.name ?? '').trim()
  const rawName = String(
    brand === 'ORAC DECOR'
      ? (product.name_uk ?? product.name ?? '')
      : (product.name ?? product.title ?? '')
  ).trim()
  const description = stripHtml(
    brand === 'ORAC DECOR'
      ? (product.description_uk ?? product.description ?? product.desc ?? '')
      : (product.description ?? product.desc ?? '')
  )
  const priceCurrency = product.price_currency ?? ''
  const priceVariants = normalizePriceVariants(product.price_variants ?? product.priceVariants, priceCurrency)
  // Feed titles name a specific pack size (the cheapest one), the way
  // competing Shopping listings do.
  const title = buildProductTitle({
    brand,
    name: rawName,
    kind: product.type,
    category,
    characteristics: product.characteristics,
    volume: cheapestVariant(priceVariants)?.volume,
  })
  const rawPrice =
    product.price_m2 ??
    product.pricePerM2 ??
    product.price_per_m2 ??
    product.price ??
    null
  const price = priceVariants.length
    ? Math.min(...priceVariants.map((variant) => Number(variant.price)))
    : toUah(rawPrice, priceCurrency)
  // EUR price behind `price`, so the live feed function can redo the
  // conversion with today's rate (see netlify/functions/live-feeds.mjs).
  const eurPrice = priceVariants.length
    ? (cheapestVariant(priceVariants)?.eurPrice ?? null)
    : priceCurrency === 'EUR' ? toNumber(rawPrice) : null

  return {
    id,
    title,
    description,
    link: productUrl(id, siteUrl),
    image: absoluteUrl(getPrimaryImage(product), siteUrl),
    brand,
    productType: [brand, category, subcategory].filter(Boolean).join(' > '),
    googleProductCategory: GOOGLE_PRODUCT_CATEGORY_BY_BRAND[brand] ?? '',
    price,
    eurPrice,
    mpn: buildMpn({ brand, name: rawName, article: product.article }),
    // "Клей" is ORAC's material for its adhesives: not a material shoppers filter by.
    material: product.characteristics?.material && product.characteristics.material !== 'Клей'
      ? product.characteristics.material
      : '',
    dimensions: buildDimensions(product.characteristics),
  }
}

function collectOikosProducts(dtb, siteUrl) {
  const products = []

  for (const section of toArray(dtb.sections)) {
    const category = section.title ?? section.id ?? ''

    for (const product of toArray(section.products)) {
      products.push(mapProduct(product, {
        brand: 'OIKOS',
        category,
        subcategory: product.subcategory ?? '',
      }, siteUrl))
    }

    for (const subcategory of toArray(section.subcategories)) {
      for (const product of toArray(subcategory.products)) {
        products.push(mapProduct(product, {
          brand: 'OIKOS',
          category,
          subcategory: subcategory.name ?? '',
        }, siteUrl))
      }
    }
  }

  return products
}

function collectOracProducts(oracDecor, siteUrl) {
  const products = []

  for (const section of toArray(oracDecor.sections)) {
    const category = section.title_uk ?? section.title ?? section.id ?? ''

    for (const product of toArray(section.products)) {
      products.push(mapProduct(product, {
        brand: 'ORAC DECOR',
        category,
        subcategory: product.subcategory ?? '',
      }, siteUrl))
    }
  }

  return products
}

function collectEliteProducts(eliteDecor, siteUrl) {
  const products = []
  for (const section of toArray(eliteDecor.sections)) {
    for (const product of toArray(section.products)) {
      products.push(mapProduct(product, {
        brand: 'ELITE DECOR',
        category: product.category ?? section.title_uk ?? section.id ?? '',
        subcategory: product.collection ?? '',
      }, siteUrl))
    }
  }
  return products
}

export async function loadUniqueProducts(root, siteUrl) {
  eurToUah = await getBuildEurRate()
  const [dtb, oracDecor, eliteDecor] = await Promise.all([
    readJson(root, 'dtb.json'),
    readJson(root, 'orac_decor.json'),
    readJson(root, 'elite_decor.json'),
  ])

  const products = [
    ...collectOikosProducts(dtb, siteUrl),
    ...collectOracProducts(oracDecor, siteUrl),
    ...collectEliteProducts(eliteDecor, siteUrl),
  ]
    .filter((product) => {
      const price = Number(product.price)
      return product.id && product.title && Number.isFinite(price) && price > 0
    })

  return [...new Map(products.map((product) => [product.id, product])).values()]
}

async function readJson(root, fileName) {
  const content = await readFile(path.join(root, fileName), 'utf8')
  return JSON.parse(content)
}
