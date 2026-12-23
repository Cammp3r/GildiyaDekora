// Serves the Merchant Center feeds with OIKOS prices at today's EUR rate.
//
// OIKOS prices are in EUR. The site converts them in the browser with the
// live PrivatBank rate, but the feeds are written at build time, so between
// deploys Merchant Center would keep the old rate and flag a price mismatch.
// Instead of rebuilding the whole site daily (10+ build minutes each time),
// this function takes the build's feed (dist/feeds/*.xml) and redoes only the
// EUR→UAH conversion, exactly as the site does: Math.round(eur × rate).
// If PrivatBank or the base files are unreachable it serves the build's prices.
import { parseEurRate } from '../../src/utils/prices.js'

const RATE_URL = 'https://api.privatbank.ua/p24api/pubinfo?exchange&json&coursid=5'

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response.json()
}

export function applyLiveRate(feed, prices, rate) {
  return feed.replace(/<item>[\s\S]*?<\/item>/g, (item) => {
    const id = item.match(/<g:id>([^<]*)<\/g:id>/)?.[1]
    const eur = id ? prices[id] : undefined
    if (!eur) return item
    return item.replace(/<g:price>[^<]*<\/g:price>/, `<g:price>${Math.round(eur * rate)} UAH</g:price>`)
  })
}

export default async (request) => {
  const { origin, pathname } = new URL(request.url)
  const baseResponse = await fetch(`${origin}/feeds${pathname}`)
  if (!baseResponse.ok) return new Response('Feed not found', { status: 404 })
  let feed = await baseResponse.text()

  try {
    const [{ prices }, rateData] = await Promise.all([
      fetchJson(`${origin}/feeds/eur-prices.json`),
      fetchJson(RATE_URL),
    ])
    feed = applyLiveRate(feed, prices, parseEurRate(rateData))
  } catch (error) {
    console.warn(`live-feeds: serving build-time prices (${error.message})`)
  }

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
      // Netlify's CDN may keep it for an hour: the rate changes at most a few times a day.
      'Netlify-CDN-Cache-Control': 'public, s-maxage=3600',
    },
  })
}

export const config = {
  path: ['/google-shopping.xml', '/google-local-inventory.xml'],
}
