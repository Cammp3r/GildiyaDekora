import { useEffect, useState } from 'react'
import { getLoadedBrandProducts, loadBrandProducts } from './products.js'

// Returns the ORAC DECOR / ELITE DECOR product list for `brand`
// ('orac-decor' | 'elite-decor'), or null while it is still loading.
// For any other brand it returns null and loads nothing.
export function useBrandProducts(brand) {
  const products = getLoadedBrandProducts(brand)
  const [, setLoadedCount] = useState(0)

  useEffect(() => {
    if (!brand || products) return undefined
    let cancelled = false
    loadBrandProducts(brand).then(() => {
      if (!cancelled) setLoadedCount((n) => n + 1)
    })
    return () => {
      cancelled = true
    }
  }, [brand, products])

  return products
}
