import { lazy } from 'react'
import { matchPath } from 'react-router-dom'
import { loadBrandProducts } from './data/products.js'

// Like React.lazy, but once the module has been loaded (e.g. by preload()
// before the first render) the page renders directly instead of suspending.
// Plain React.lazy always suspends on its first render, which showed the
// "Завантаження…" fallback over the prerendered HTML and caused a big
// layout shift (CLS) on every first visit.
function lazyPage(factory) {
  let Loaded = null
  let promise = null
  const preload = () => {
    promise ??= factory().then(
      (module) => {
        Loaded = module.default
        return module
      },
      (error) => {
        promise = null // allow a retry (e.g. a chunk that failed to download)
        throw error
      },
    )
    return promise
  }
  const LazyPage = lazy(preload)

  function Page(props) {
    return Loaded ? <Loaded {...props} /> : <LazyPage {...props} />
  }
  Page.preload = preload
  return Page
}

export const ProductsPage = lazyPage(() => import('./pages/ProductsPage.jsx'))
export const ProductDetailsPage = lazyPage(() => import('./pages/ProductDetailsPage.jsx'))
export const GalleryPage = lazyPage(() => import('./pages/GalleryPage.jsx'))
export const ContactPage = lazyPage(() => import('./pages/ContactPage.jsx'))
export const CartPage = lazyPage(() => import('./pages/CartPage.jsx'))
export const PrivacyPolicyPage = lazyPage(() => import('./pages/PrivacyPolicyPage.jsx'))
export const ReturnPolicyPage = lazyPage(() => import('./pages/ReturnPolicyPage.jsx'))
export const NanesennyaFarbyPage = lazyPage(() => import('./pages/seo/NanesennyaFarbyPage.jsx'))
export const KupytyLipnynyKyivPage = lazyPage(() => import('./pages/seo/KupytyLipnynyKyivPage.jsx'))
export const KupytyFarbuOikosKyivPage = lazyPage(() => import('./pages/seo/KupytyFarbuOikosKyivPage.jsx'))
export const KupytyEliteDecorKyivPage = lazyPage(() => import('./pages/seo/KupytyEliteDecorKyivPage.jsx'))
export const KupytyFarbuDlyaStinKyivPage = lazyPage(() => import('./pages/seo/KupytyFarbuDlyaStinKyivPage.jsx'))
export const OplataIDostavkaPage = lazyPage(() => import('./pages/seo/OplataIDostavkaPage.jsx'))
export const ProductIndexPage = lazyPage(() => import('./pages/ProductIndexPage.jsx'))
export const VenetsianskaShtukaturkaPage = lazyPage(() => import('./pages/seo/VenetsianskaShtukaturkaPage.jsx'))
export const MikrotsementPage = lazyPage(() => import('./pages/seo/MikrotsementPage.jsx'))
export const FasadniFarbyPage = lazyPage(() => import('./pages/seo/FasadniFarbyPage.jsx'))

const SIMPLE_ROUTES = [
  ['/gallery', GalleryPage],
  ['/contact', ContactPage],
  ['/cart', CartPage],
  ['/privacy-policy', PrivacyPolicyPage],
  ['/return-policy', ReturnPolicyPage],
  ['/nanesennya-farby-kyiv', NanesennyaFarbyPage],
  ['/kupyty-lipnynu-kyiv', KupytyLipnynyKyivPage],
  ['/kupyty-farbu-oikos-kyiv', KupytyFarbuOikosKyivPage],
  ['/kupyty-elite-decor-kyiv', KupytyEliteDecorKyivPage],
  ['/kupyty-farbu-dlya-stin-kyiv', KupytyFarbuDlyaStinKyivPage],
  ['/oplata-i-dostavka', OplataIDostavkaPage],
  ['/venetsianska-shtukaturka-kyiv', VenetsianskaShtukaturkaPage],
  ['/mikrotsement-kyiv', MikrotsementPage],
  ['/fasadni-farby-kyiv', FasadniFarbyPage],
]

// Loads the code (and, for ORAC/ELITE pages, the product data) the page at
// `pathname` needs, so the first render can show it without a fallback.
export function preloadRoute(pathname, search = '') {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/products/orac-decor' || path === '/products/elite-decor') {
    return Promise.all([ProductsPage.preload(), loadBrandProducts(path.slice('/products/'.length))])
  }
  // Category / collection pages: /products/<brand>/<slug>
  const category = matchPath('/products/:brand/:slug', path)
  if (category && ['oikos', 'orac-decor', 'elite-decor'].includes(category.params.brand)) {
    return Promise.all([ProductsPage.preload(), loadBrandProducts(category.params.brand)])
  }

  if (path === '/products') {
    const brand = new URLSearchParams(search).get('brand')
    return Promise.all([ProductsPage.preload(), loadBrandProducts(brand)])
  }

  if (path === '/katalog-tovariv') {
    return Promise.all([
      ProductIndexPage.preload(),
      loadBrandProducts('orac-decor'),
      loadBrandProducts('elite-decor'),
    ])
  }

  const product = matchPath('/products/:id', path)
  if (product) {
    let id = product.params.id ?? ''
    try {
      id = decodeURIComponent(id)
    } catch {
      // keep the raw id; the page shows "not found" for it anyway
    }
    const brand = id.startsWith('orac-') ? 'orac-decor' : id.startsWith('elite-') ? 'elite-decor' : null
    return Promise.all([ProductDetailsPage.preload(), loadBrandProducts(brand)])
  }

  const page = SIMPLE_ROUTES.find(([route]) => route === path)?.[1]
  return page ? page.preload() : Promise.resolve()
}
