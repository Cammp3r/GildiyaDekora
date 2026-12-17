const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api').replace(/\/$/, '')

// Telegram goes through our own server and is the primary channel. Give it
// enough time to cover a slow Render response, but never hang forever.
const TELEGRAM_TIMEOUT_MS = 20000
// Email (FormSubmit) is a backup channel. It is only waited for when Telegram
// failed, and at most this long after the submission started.
const EMAIL_FALLBACK_WAIT_MS = 25000

async function sendTelegram(payload) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TELEGRAM_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_URL}/notify/telegram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
      signal: controller.signal,
    })
    if (!response.ok) return false
    const data = await response.json().catch(() => null)
    return data?.ok === true
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

// Not aborted on purpose: FormSubmit is often slow, and a late email is still
// better than a cancelled one.
async function sendEmail(endpoint, formData) {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Sends a form submission to Telegram (primary) and email (background).
 * Resolves true as soon as Telegram confirms delivery; otherwise falls back to
 * the email result, waiting no longer than EMAIL_FALLBACK_WAIT_MS in total.
 */
export async function deliverSubmission({ telegramPayload, emailEndpoint, emailData }) {
  const emailPromise = sendEmail(emailEndpoint, emailData)
  const emailWithinDeadline = Promise.race([
    emailPromise,
    new Promise((resolve) => setTimeout(() => resolve(false), EMAIL_FALLBACK_WAIT_MS)),
  ])

  if (await sendTelegram(telegramPayload)) return true
  return emailWithinDeadline
}
