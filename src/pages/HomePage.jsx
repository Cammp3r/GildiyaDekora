import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import aboutPhoto from '../../photos/photo_16_2026-04-24_14-48-46.jpg'
import heroPhoto from '../../photos/photo_72_2026-04-24_14-48-46.jpg'
import { Seo } from '../seo/Seo.jsx'

export default function HomePage() {
  const location = useLocation()

  useEffect(() => {
    if (location.state?.scrollToAbout) {
      setTimeout(() => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
      }, 80)
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [location.state])

  return (
    <>
      <Seo
        title="Фарби OIKOS та ліпнина ORAC DECOR у Києві"
        description="Офіційний дилер OIKOS і ORAC DECOR у Києві. Декоративні фарби, венеціанська штукатурка, мікроцемент і ліпнина. Продаємо та наносимо. Консультація безкоштовно — зателефонуйте!"
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          '@id': 'https://gihldihja-decora.ua/#business',
          name: 'Гільдія Декора',
          // The Google Business Profile is listed as «НТЧП "Гильдия Декора"»;
          // the alternate names let Google match it to this site.
          alternateName: ['Гильдия Декора', 'НТЧП «Гильдия Декора»'],
          description: 'Офіційний дилер OIKOS в Україні. Продаж та нанесення декоративних фарб, венеціанської штукатурки, мікроцементу OIKOS та ліпнини ORAC DECOR у Києві.',
          url: 'https://gihldihja-decora.ua',
          telephone: '+380675039352',
          email: 'gildiya@meta.ua',
          image: 'https://gihldihja-decora.ua/logo-transparent.png',
          priceRange: '₴₴₴',
          // No aggregateRating here: the Google Business Profile reviews are
          // not shown on this page, and Google ignores (and may flag) a
          // business marking up its own rating without visible reviews.
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'вул. Сергія Гусовського 12/7, оф. 10',
            addressLocality: 'Київ',
            addressCountry: 'UA',
            postalCode: '04050',
          },
          // No "geo" here: the old coordinates were the centre of Kyiv, not
          // the office. The map location comes from the Google profile below.
          hasMap: 'https://share.google/6uTmN2kPF7SfzVvX6',
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
              opens: '09:00',
              closes: '18:00',
            },
          ],
          sameAs: [
            'https://www.facebook.com/GildiyaDecora/',
            'https://www.instagram.com/gildiya_decora/',
            'https://www.google.com/search?kgmid=/g/11hyhf1pbn',
          ],
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Декоративні матеріали OIKOS та ORAC DECOR',
            itemListElement: [
              { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Продаж декоративних фарб OIKOS' } },
              { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Нанесення декоративної штукатурки' } },
              { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Продаж ліпнини ORAC DECOR' } },
              { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Консультація з підбору матеріалів' } },
            ],
          },
        }}
      />
      <div className="home">
        {/* Hero */}
        <section className="home-hero">
          <div className="home-hero-text">
            <p className="home-eyebrow">Гільдія Декора — офіційний дилер OIKOS в Україні</p>
            <h1 className="home-title">
              Декоративні фарби<br /> <span className="home-stroke">OIKOS</span> та ліпнина <span className="nowrap">ORAC DECOR</span> у Києві
            </h1>
            <p className="home-lead">
              Продаємо і наносимо декоративні фарби, венеціанську штукатурку та мікроцемент OIKOS.
              Понад 840 відтінків, сертифіковані матеріали і консультація з підбору.
            </p>
            <div className="home-actions">
              <Link to="/products/" className="home-btn">Переглянути каталог</Link>
              <Link to="/contact/" className="home-link">Замовити консультацію</Link>
            </div>
          </div>
          <figure className="home-hero-media">
            <img
              src={heroPhoto}
              width="985"
              height="1280"
              alt="Стіна з золотим декоративним покриттям і штукатуркою — об'єкт Гільдії Декора"
              fetchPriority="high"
              decoding="async"
            />
            <figcaption className="home-hero-plate">
              <span className="home-plate-num">840+</span>
              <span className="home-plate-label">відтінків у каталозі</span>
            </figcaption>
            <Link to="/gallery/" className="home-hero-credit">Наші об'єкти</Link>
          </figure>
        </section>

        {/* Finishes */}
        <div className="home-finishes">
          <ul className="home-finishes-list">
            <li><Link to="/products/oikos/dekoratyvni-farby/">Декоративні фарби</Link></li>
            <li><Link to="/venetsianska-shtukaturka-kyiv/">Венеціанська штукатурка</Link></li>
            <li><Link to="/mikrotsement-kyiv/">Мікроцемент</Link></li>
            <li>Ефект крейди</li>
            <li>Металік</li>
            <li>Перламутр</li>
            <li>Рельєфні покриття</li>
            <li>Матові текстури</li>
          </ul>
        </div>

        {/* About */}
        <section className="home-about" id="about">
          <div className="home-about-inner">
            <div className="home-about-text">
              <h2>Про компанію <span className="nowrap">«Гільдія Декора»</span></h2>
              <p>
                Ми офіційний дилер італійської компанії <strong>OIKOS</strong> в Україні: продаємо
                і наносимо декоративні матеріали для внутрішніх і фасадних робіт. Продукцію OIKOS
                представлено у понад 80 країнах світу.
              </p>
              <p>
                Також ми офіційні дилери <strong>ORAC DECOR</strong> — бельгійського виробника
                поліуретанової ліпнини. Карнизи, молдинги, стінові панелі та декоративні елементи
                ORAC DECOR завершують інтер'єр — від класики до сучасного мінімалізму. Матеріал
                Purotouch легший за гіпс, не боїться вологи і легко монтується.
              </p>
              <p>
                У каталозі є й ліпнина <strong>ELITE DECOR</strong> з колекцій Gaudi Decor і Grand
                Decor: карнизи, молдинги, плінтуси, розетки та 3D-панелі з поліуретану для
                класичних і сучасних інтер'єрів за доступними цінами.
              </p>
              <ul className="home-facts">
                <li>Офіційний дилер OIKOS, ORAC DECOR та ELITE DECOR</li>
                <li>Продаж і нанесення фарб</li>
                <li>Сертифіковані матеріали</li>
                <li>Консультація з підбору</li>
              </ul>
            </div>
            <div className="home-about-media">
              <img
                src={aboutPhoto}
                width="1024"
                height="1280"
                alt="Стіна з ліпними панелями та 3D-плиткою — об'єкт Гільдії Декора"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
