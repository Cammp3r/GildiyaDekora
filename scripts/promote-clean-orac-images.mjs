// Google Merchant Center disapproves listings whose main image carries a
// watermark ("Рекламний оверлей на зображенні"). Nearly every
// `oracdecor-official-*` photo (and the `*-technical-*` drawings) has an
// "oracdecor.com.ua" watermark, while ORAC's own `orac-render-*` images are
// clean. The feed, the product JSON-LD and og:image all use photos[0], so this
// moves a clean render to the front of each ORAC product's photos.
//
// Re-run after any re-import of orac_decor.json:
//   node scripts/promote-clean-orac-images.mjs
import fs from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const CATALOG_PATH = new URL('../orac_decor.json', import.meta.url)

// "Карниз гладкий Orac Decor C332" -> "c332"; "... SX162-RAL9003 цвет белый" -> "sx162"
function productCode(product) {
  const name = String(product.name ?? '').replace(/-RAL\d+.*/i, '')
  const codes = name.match(/[A-Z]{1,3}\d{2,5}[A-Z]{0,2}/gi) ?? []
  return (codes.at(-1) ?? '').toLowerCase()
}

function baseName(url) {
  return url.split('/').pop().replace(/-[0-9a-f]{10}\.webp$/, '')
}

// What follows "orac-render-<code>-", e.g. "cornice-moulding", "3d", "c".
function renderDescriptor(url, code) {
  const prefix = `orac-render-${code}-`
  const name = baseName(url)
  return name.startsWith(prefix) ? name.slice(prefix.length) : null
}

// A shot of this product alone: no cross-sections, duplicates, or scenes that
// combine it with other codes ("2xcx190-3d", "p9900-c-border", "s-110").
function isProductShot(descriptor) {
  return (
    descriptor !== null &&
    !/image|copy|cross|trans|flip/.test(descriptor) &&
    !/\d/.test(descriptor.replace(/3d/g, ''))
  )
}

// Fallback: ORAC's own profile drawing (white background, no watermark).
function isCleanCrossSection(descriptor) {
  return descriptor !== null && /cross-section/.test(descriptor) && !/black|copy/.test(descriptor)
}

// Some drawings are white lines on a transparent background: on the white
// page (and in Shopping) they show up as an empty square.
async function hasVisibleContent(url) {
  const { channels } = await sharp(fileURLToPath(new URL(`../public${url}`, import.meta.url)))
    .flatten({ background: '#ffffff' })
    .stats()
  return channels.slice(0, 3).some((channel) => channel.min < 200)
}

async function findCleanCrossSection(photos, code) {
  for (const url of photos) {
    if (isCleanCrossSection(renderDescriptor(url, code)) && (await hasVisibleContent(url))) return url
  }
  return undefined
}

const catalog = JSON.parse(await fs.readFile(CATALOG_PATH, 'utf8'))
let changed = 0
let alreadyClean = 0
const unresolved = []

for (const section of catalog.sections ?? []) {
  for (const product of section.products ?? []) {
    const photos = Array.isArray(product.photos) ? product.photos : []
    const code = productCode(product)
    const clean =
      photos.find((url) => isProductShot(renderDescriptor(url, code))) ??
      (await findCleanCrossSection(photos, code))

    if (!clean) {
      unresolved.push(product.name)
      continue
    }
    if (photos[0] === clean) {
      alreadyClean += 1
      continue
    }

    product.photos = [clean, ...photos.filter((url) => url !== clean)]
    changed += 1
  }
}

await fs.writeFile(CATALOG_PATH, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8')

console.log(`Moved a clean render to the front for ${changed} products (${alreadyClean} already clean).`)
if (unresolved.length) {
  console.log(`No clean image found for ${unresolved.length} products (main image unchanged):`)
  for (const name of unresolved) console.log(`  - ${name}`)
}
