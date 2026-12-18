import './App.css'
import { Suspense } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import ScrollToTop from './components/ScrollToTop.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

import {
  CartPage,
  ContactPage,
  GalleryPage,
  KupytyEliteDecorKyivPage,
  KupytyFarbuDlyaStinKyivPage,
  KupytyFarbuOikosKyivPage,
  KupytyLipnynyKyivPage,
  NanesennyaFarbyPage,
  OplataIDostavkaPage,
  PrivacyPolicyPage,
  ProductDetailsPage,
  ProductIndexPage,
  ProductsPage,
  ReturnPolicyPage,
  VenetsianskaShtukaturkaPage,
  MikrotsementPage,
  FasadniFarbyPage,
} from './routes.jsx'

function App() {
  return (
    <div className="App">
      <a className="skip-link" href="#main-content">Перейти до вмісту</a>
      <Header />

      <main id="main-content" tabIndex={-1}>
      <ErrorBoundary>
      <Suspense
        fallback={
          <div className="container" style={{ padding: '4rem 0' }}>
            Завантаження…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/orac-decor" element={<ProductsPage />} />
          <Route path="/products/elite-decor" element={<ProductsPage />} />
          <Route path="/products/oikos/:categorySlug" element={<ProductsPage />} />
          <Route path="/products/orac-decor/:categorySlug" element={<ProductsPage />} />
          <Route path="/products/elite-decor/:categorySlug" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/nanesennya-farby-kyiv" element={<NanesennyaFarbyPage />} />
          <Route path="/kupyty-lipnynu-kyiv" element={<KupytyLipnynyKyivPage />} />
          <Route path="/kupyty-farbu-oikos-kyiv" element={<KupytyFarbuOikosKyivPage />} />
          <Route path="/kupyty-elite-decor-kyiv" element={<KupytyEliteDecorKyivPage />} />
          <Route path="/kupyty-farbu-dlya-stin-kyiv" element={<KupytyFarbuDlyaStinKyivPage />} />
          <Route path="/oplata-i-dostavka" element={<OplataIDostavkaPage />} />
          <Route path="/katalog-tovariv" element={<ProductIndexPage />} />
          <Route path="/venetsianska-shtukaturka-kyiv" element={<VenetsianskaShtukaturkaPage />} />
          <Route path="/mikrotsement-kyiv" element={<MikrotsementPage />} />
          <Route path="/fasadni-farby-kyiv" element={<FasadniFarbyPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/return-policy" element={<ReturnPolicyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
      </main>

      <ScrollToTop />
      <Footer />
    </div>
  )
}

export default App
