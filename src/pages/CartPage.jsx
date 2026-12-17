import PhoneInput from '../components/PhoneInput.jsx'
import { isValidPhone } from '../utils/phone.js'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/CartContext.jsx'
import { useEurRate } from '../context/ExchangeRateContext.jsx'
import { useEffect, useRef, useState } from 'react'
import { Seo } from '../seo/Seo.jsx'
import { deliverSubmission } from '../utils/formDelivery.js'

function getItemPrice(item, eurRate) {
  if (item.eurPrice && Number.isFinite(item.eurPrice)) {
    return Math.round(item.eurPrice * eurRate)
  }
  const p = Number(item.unitPrice)
  return Number.isFinite(p) ? p : 0
}

const CONTACT_EMAIL = 'gildiya@meta.ua'
const ORDER_FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`
const ORDER_RATE_LIMIT_KEY = 'gildiyaDekoraOrderSubmissions'
const ORDER_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const ORDER_RATE_LIMIT_MAX = 3
const ORDER_COOLDOWN_MS = 60 * 1000
const ORDER_MIN_FILL_TIME_MS = 3000

function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '-'
  const num = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(num)) return '-'
  return `${num.toLocaleString('uk-UA')} грн`
}

function sanitizeInput(value, maxLen = 1000) {
  if (typeof value !== 'string') return ''
  // eslint-disable-next-line no-control-regex -- Strip control characters from submitted text.
  let s = value.replace(/<[^>]*>/g, '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim()
  return s.length > maxLen ? s.slice(0, maxLen) : s
}

function validateOrderForm(values) {
  const errors = { name: '', phone: '', email: '', comment: '' }
  const namePattern = /^[A-Za-zА-Яа-яЁёІіЇїЄєҐґ'' -]{2,60}$/
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

  if (!namePattern.test(values.name)) errors.name = "Вкажіть ім'я від 2 до 60 літер."
  if (!emailPattern.test(values.email)) errors.email = 'Вкажіть коректний email.'
  if (!isValidPhone(values.phone)) {
    errors.phone = 'Вкажіть коректний номер телефону.'
  }
  return errors
}

function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}

function getOrderSubmissions(now = Date.now()) {
  try {
    const saved = JSON.parse(localStorage.getItem(ORDER_RATE_LIMIT_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((t) => Number.isFinite(t) && now - t < ORDER_RATE_LIMIT_WINDOW_MS)
  } catch { return [] }
}

function getRateLimitMessage(now = Date.now()) {
  const submissions = getOrderSubmissions(now)
  const last = submissions.at(-1)
  if (last && now - last < ORDER_COOLDOWN_MS) {
    return `Зачекайте ${Math.ceil((ORDER_COOLDOWN_MS - (now - last)) / 1000)} с. перед наступним відправленням.`
  }
  if (submissions.length >= ORDER_RATE_LIMIT_MAX) {
    return 'Занадто багато замовлень. Спробуйте через 15 хвилин або зателефонуйте нам.'
  }
  return ''
}

function saveOrderSubmission(now = Date.now()) {
  const submissions = [...getOrderSubmissions(now), now]
  localStorage.setItem(ORDER_RATE_LIMIT_KEY, JSON.stringify(submissions))
}

function buildOrderText(items, totalPrice, eurRate, includeOptions = false) {
  const lines = items.map((item, i) => {
    const qty = Number(item.quantity) || 1
    const unitPrice = getItemPrice(item, eurRate)
    const lineTotal = unitPrice > 0 ? unitPrice * qty : null
    // variantTitle is often already "<name> <volume>" (normalizeVariantTitle
    // embeds the volume into the title upstream) — appending item.volume
    // again in that case duplicated it, e.g. "ARGILLA MATERICA TR 5 кг 5 кг".
    const volumeAlreadyInTitle = item.variantTitle && item.volume && item.variantTitle.includes(item.volume)
    const variant = item.variantTitle
      ? ` (${item.variantTitle}${item.volume && !volumeAlreadyInTitle ? ' ' + item.volume : ''})`
      : (item.volume ? ` (${item.volume})` : '')
    const price = unitPrice > 0 ? ` — ${unitPrice.toLocaleString('uk-UA')} грн/шт.` : ''
    const total = lineTotal ? ` = ${lineTotal.toLocaleString('uk-UA')} грн` : ''
    const options = includeOptions ? [item.color && `Колір: ${item.color}`, item.texture && `Текстура: ${item.texture}`].filter(Boolean).join('; ') : ''
    return `${i + 1}. ${item.title}${variant}${options ? ` [${options}]` : ''}${price} × ${qty}${total}`
  })
  lines.push(`\nЗагальна сума: ${totalPrice.toLocaleString('uk-UA')} грн`)
  return lines.join('\n')
}

export default function CartPage() {
  const eurRate = useEurRate()
  const { items, totalPrice, setQuantity, removeItem, clearCart } = useCart()
  const [localQty, setLocalQty] = useState({})
  const [status, setStatus] = useState('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const [errors, setErrors] = useState({ name: '', phone: '', email: '', comment: '' })
  // Set on mount (and when the cart changes) by the effect below.
  const formStartedAt = useRef(0)

  // Reset timer when items change (user added something)
  useEffect(() => { formStartedAt.current = Date.now() }, [items.length])

  // localQty only holds what the user is typing; once committed, the draft is
  // dropped and the input shows the cart's real quantity again.
  function commitQuantity(id) {
    const raw = localQty[id]
    if (raw == null) return
    const trimmed = String(raw).trim()
    if (trimmed !== '') {
      const num = Number(trimmed)
      setQuantity(id, !Number.isFinite(num) || num < 1 ? 1 : Math.floor(num))
    }
    setLocalQty((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const honeypot = String(formData.get('_honey') || '').trim()
    const now = Date.now()

    const raw = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      phone: String(formData.get('phone') || ''),
      comment: String(formData.get('comment') || ''),
    }
    const values = {
      name: sanitizeInput(raw.name, 60),
      email: sanitizeInput(raw.email, 254),
      phone: sanitizeInput(raw.phone, 20),
      comment: sanitizeInput(raw.comment, 500),
    }

    const nextErrors = validateOrderForm(values)
    setErrors(nextErrors)
    if (hasErrors(nextErrors)) {
      setStatus('error')
      setStatusMessage('Перевірте поля форми і спробуйте ще раз.')
      return
    }

    if (honeypot) {
      form.reset()
      setErrors({ name: '', phone: '', email: '', comment: '' })
      setStatus('success')
      setStatusMessage('Дякуємо! Ваше замовлення прийнято.')
      return
    }

    if (now - formStartedAt.current < ORDER_MIN_FILL_TIME_MS) {
      setStatus('error')
      setStatusMessage('Спробуйте відправити ще раз через кілька секунд.')
      return
    }

    const rateLimitMsg = getRateLimitMessage(now)
    if (rateLimitMsg) {
      setStatus('error')
      setStatusMessage(rateLimitMsg)
      return
    }

    const orderText = buildOrderText(items, totalPrice, eurRate)
    const cleanFormData = new FormData()
    cleanFormData.append('_subject', `Нове замовлення від ${values.name} — Гільдія Декора`)
    cleanFormData.append('_template', 'table')
    cleanFormData.append('_captcha', 'false')
    cleanFormData.append('_honey', '')
    cleanFormData.append("Ім'я", values.name)
    cleanFormData.append('Телефон', values.phone)
    cleanFormData.append('Email', values.email)
    if (values.comment) cleanFormData.append('Коментар', values.comment)
    cleanFormData.append('Товари', buildOrderText(items, totalPrice, eurRate, true))

    setStatus('sending')
    setStatusMessage('Відправляємо замовлення...')

    const delivered = await deliverSubmission({
      telegramPayload: {
        type: 'order',
        name: values.name,
        email: values.email,
        phone: values.phone,
        message: values.comment,
        items: orderText,
        totalQuantity: items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
        totalPrice: formatMoney(totalPrice),
      },
      emailEndpoint: ORDER_FORM_ENDPOINT,
      emailData: cleanFormData,
    })

    if (!delivered) {
      setStatus('error')
      setStatusMessage('Не вдалося відправити замовлення. Спробуйте ще раз або зателефонуйте нам.')
      return
    }

    saveOrderSubmission()
    clearCart()
    setErrors({ name: '', phone: '', email: '', comment: '' })
    setStatus('success')
    setStatusMessage('Дякуємо! Ваше замовлення прийнято. Протягом дня ми вам передзвонимо.')
    window.gtag?.('event', 'conversion', { send_to: 'AW-18195334174/7WNrCLW1lM0cEJ6Im-RD', transaction_id: '' })
  }

  return (
    <section className="cart">
      <Seo
        title="Кошик"
        description="Кошик замовлення Гільдії Декору."
        canonicalPath="/cart"
        noindex
      />
      <div className="container">
        <h1 className="section-title">Кошик</h1>

        {items.length === 0 && status !== 'success' ? (
          <div className="cart-empty">
            <p>Кошик порожній</p>
            <div style={{ marginTop: '1rem' }}>
              <Link to="/products" className="add-btn">
                Перейти до каталогу
              </Link>
            </div>
          </div>
        ) : status === 'success' ? (
          <div className="cart-empty">
            <p style={{ fontSize: '1.2rem', color: 'var(--ink)' }}>{statusMessage}</p>
            <div style={{ marginTop: '1rem' }}>
              <Link to="/products" className="add-btn">
                Повернутись до каталогу
              </Link>
            </div>
          </div>
        ) : (
          <>
          
            <div className="cart-layout">
              <div className="cart-order-form">
                <h2 className="cart-order-form-title">Оформити замовлення</h2>
                <p className="cart-order-form-desc">
                  Заповніть форму — ми зв'яжемося з вами для підтвердження та уточнення деталей доставки.
                </p>
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  <label className="contact-honeypot" aria-hidden="true">
                    <span>Website</span>
                    <input type="text" name="_honey" tabIndex="-1" autoComplete="off" />
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Ваше ім’я</span>
                    <input
                      type="text"
                      name="name"
                      placeholder="Ваше ім'я"
                      autoComplete="name"
                      minLength="2"
                      maxLength="60"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'order-name-error' : undefined}
                      required
                    />
                    {errors.name && <span id="order-name-error" className="contact-field-error">{errors.name}</span>}
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Ваш номер телефону</span>
                    <PhoneInput
                      name="phone"
                      placeholder="Ваш номер телефону"
                      autoComplete="tel"
                      inputMode="tel"
                  aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'order-phone-error' : undefined}
                      required
                    />
                    {errors.phone && <span id="order-phone-error" className="contact-field-error">{errors.phone}</span>}
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Ваш email</span>
                    <input
                      type="email"
                      name="email"
                      placeholder="Ваш email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'order-email-error' : undefined}
                      required
                    />
                    {errors.email && <span id="order-email-error" className="contact-field-error">{errors.email}</span>}
                  </label>

                  <label className="contact-field">
                    <span className="contact-field-label">Коментар (необов’язково)</span>
                    <textarea
                      name="comment"
                      placeholder="Коментар до замовлення (необов'язково)"
                      rows="3"
                      maxLength="500"
                    />
                  </label>

                  <button type="submit" className="submit-button" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Відправляємо...' : 'Підтвердити замовлення'}
                  </button>

                  {statusMessage && status !== 'success' && (
                    <p className={`contact-form-status contact-form-status-${status}`} role="status">
                      {statusMessage}
                    </p>
                  )}
                </form>
              </div>
              <div className="cart-items-column">
                <div className="cart-summary">
                  <div className="cart-summary-row">
                    <span>Разом</span>
                    <strong>{formatMoney(totalPrice)}</strong>
                  </div>
                  <div className="cart-summary-note">
                  </div>
                </div>

                <div className="cart-list">
                  {items.map((item) => {
                    const unitPrice = getItemPrice(item, eurRate)
                    const quantity = Number(item.quantity)
                    const lineTotal = unitPrice * (Number.isFinite(quantity) ? quantity : 0)
                    const productId = item.productId ?? item.id.split(':')[0]
                    const productHref = `/products/${encodeURIComponent(productId)}`

                    return (
                      <div key={item.cartId} className="cart-item">
                        <Link to={productHref} className="cart-item-media">
                          {item.image ? (
                            <img src={item.image} alt={item.title} loading="lazy" />
                          ) : (
                            <div className="cart-item-placeholder" />
                          )}
                        </Link>

                        <div className="cart-item-main">
                          <Link to={productHref} className="cart-item-title">{item.title}</Link>
                          <div className="cart-item-meta">
                            {item.variantTitle ? (
                              <span>
                                {item.variantTitle}
                                {item.volume && !item.variantTitle.includes(item.volume) ? ' ' + item.volume : ''}
                              </span>
                            ) : (
                              item.volume && <span>{item.volume}</span>
                            )}
                            {item.color && <span>Колір: {item.color}</span>}
                            {item.texture && <span>Текстура: {item.texture}</span>}
                            <span>{formatMoney(unitPrice)} / шт.</span>
                          </div>

                          <div className="cart-item-controls">
                            <label className="cart-label">
                              Кількість
                              <input
                                className="cart-input"
                                type="number"
                                min="1"
                                step="1"
                                value={localQty[item.cartId] ?? String(item.quantity)}
                                onChange={(e) =>
                                  setLocalQty((prev) => ({ ...prev, [item.cartId]: e.target.value }))
                                }
                                onBlur={() => commitQuantity(item.cartId)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') { commitQuantity(item.cartId); e.currentTarget.blur() }
                                }}
                              />
                            </label>
                            <button type="button" className="add-btn" onClick={() => removeItem(item.cartId)}>
                              Видалити
                            </button>
                          </div>
                        </div>

                        <div className="cart-item-total">{formatMoney(lineTotal)}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
