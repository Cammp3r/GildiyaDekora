import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './cart/CartContext.jsx'
import { ExchangeRateProvider } from './context/ExchangeRateContext.jsx'
import { preloadRoute } from './routes.jsx'

function render() {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <ExchangeRateProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </ExchangeRateProvider>
      </BrowserRouter>
    </StrictMode>,
  )
}

// The page already shows its prerendered HTML. Load the current route's code
// and data first, so React's first render replaces it with the same page
// instead of a "Завантаження…" placeholder (which caused a big layout shift).
// Never wait longer than 8s: on a failed chunk the normal lazy path retries.
const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
const { pathname, search } = window.location
const routePath = base && pathname.startsWith(base) ? pathname.slice(base.length) || '/' : pathname
const timeout = new Promise((resolve) => setTimeout(resolve, 8000))
Promise.race([Promise.resolve().then(() => preloadRoute(routePath, search)), timeout])
  .catch(() => {})
  .finally(render)
