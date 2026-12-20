import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../logos/logo-transparent.png'

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const location = useLocation()
  const navigate = useNavigate()

  const handleAboutClick = (e) => {
    e.preventDefault()
    if (location.pathname === '/') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/', { state: { scrollToAbout: true } })
    }
  }

  // Same fix as Header: clicking "/" while already on "/" doesn't change
  // location.state, so HomePage's scroll-restore effect never re-fires.
  const handleLogoClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="logo" style={{ color: '#f5f0e8' }} onClick={handleLogoClick}>
            <img src={logo} alt="Гільдія Декора" />
            <div className="logo-text" style={{ color: '#f5f0e8' }}>
              <span className="logo-main">Гільдія</span>
              <span className="logo-sub">Декора</span>
            </div>
          </Link>
          <p className="footer-desc">
            Офіційний дилер OIKOS та ORAC DECOR в Україні. Продаж і нанесення декоративних фарб, венеціанської штукатурки, мікроцементу та ліпнини у Києві.
          </p>
          <ul className="footer-contacts" aria-label="Контакти">
            <li><a href="tel:+380675039352" className="footer-link">+38 (067) 503-93-52</a></li>
            <li><a href="https://share.google/6uTmN2kPF7SfzVvX6" target="_blank" rel="noreferrer" className="footer-link">м. Київ, вул. Сергія Гусовського 12/7</a></li>
            <li><a href="mailto:gildiya@meta.ua" className="footer-link">gildiya@meta.ua</a></li>
          </ul>
          <div className="footer-social">
            <a href="https://www.facebook.com/GildiyaDecora/" target="_blank" rel="noreferrer" className="footer-link">Facebook</a>
            <a href="https://www.instagram.com/gildiya_decora/" target="_blank" rel="noreferrer" className="footer-link">Instagram</a>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <h2>Навігація</h2>
            <ul>
              <li><a href="/#about" className="footer-link" onClick={handleAboutClick}>Про нас</a></li>
              <li><Link to="/products/" className="footer-link">Каталог</Link></li>
              <li><Link to="/katalog-tovariv/" className="footer-link">Усі товари</Link></li>
              <li><Link to="/gallery/" className="footer-link">Галерея</Link></li>
              <li><Link to="/contact/" className="footer-link">Контакти</Link></li>
              <li><Link to="/oplata-i-dostavka/" className="footer-link">Оплата і доставка</Link></li>
              <li><Link to="/return-policy/" className="footer-link">Повернення замовлення</Link></li>
              <li><Link to="/privacy-policy/" className="footer-link">Конфіденційність</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>Фарби OIKOS</h2>
            <ul>
              <li><Link to="/kupyty-farbu-oikos-kyiv/" className="footer-link">Купити фарбу Київ</Link></li>
              <li><Link to="/kupyty-farbu-dlya-stin-kyiv/" className="footer-link">Фарба для стін Київ</Link></li>
              <li><Link to="/products/" className="footer-link">Каталог OIKOS</Link></li>
              <li><Link to="/products/oikos/dekoratyvni-farby/" className="footer-link">Декоративні фарби</Link></li>
              <li><Link to="/venetsianska-shtukaturka-kyiv/" className="footer-link">Венеціанська штукатурка</Link></li>
              <li><Link to="/mikrotsement-kyiv/" className="footer-link">Мікроцемент</Link></li>
              <li><Link to="/fasadni-farby-kyiv/" className="footer-link">Фасадні фарби</Link></li>
              <li><Link to="/products/?type=primer" className="footer-link">Ґрунтівки</Link></li>
              <li><Link to="/nanesennya-farby-kyiv/" className="footer-link">Нанесення фарби Київ</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>Ліпнина ORAC DECOR</h2>
            <ul>
              <li><Link to="/kupyty-lipnynu-kyiv/" className="footer-link">Купити ліпнину Київ</Link></li>
              <li><Link to="/products/orac-decor/" className="footer-link">Каталог ORAC DECOR</Link></li>
              <li><Link to="/products/orac-decor/karnyzy/" className="footer-link">Карнизи</Link></li>
              <li><Link to="/products/orac-decor/moldynhy/" className="footer-link">Молдинги</Link></li>
              <li><Link to="/products/orac-decor/dekoratyvni-elementy/" className="footer-link">3D-панелі та декор</Link></li>
              <li><Link to="/contact/" className="footer-link">Консультація</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h2>Ліпнина ELITE DECOR</h2>
            <ul>
              <li><Link to="/kupyty-elite-decor-kyiv/" className="footer-link">Купити ELITE DECOR Київ</Link></li>
              <li><Link to="/products/elite-decor/" className="footer-link">Каталог ELITE DECOR</Link></li>
              <li><Link to="/products/elite-decor/gaudi-decor/" className="footer-link">Купити Gaudi Decor</Link></li>
              <li><Link to="/products/elite-decor/grand-decor/" className="footer-link">Купити Grand Decor</Link></li>
              <li><Link to="/contact/" className="footer-link">Консультація</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>&copy; {currentYear} Гільдія Декора · Офіційний дилер OIKOS та ORAC DECOR · Всі права захищені</span>
      </div>
    </footer>
  )
}
