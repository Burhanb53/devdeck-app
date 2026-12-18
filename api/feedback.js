// Help & support "Send to the maker": emails the report through your own SMTP account. Nothing is stored.
// Vercel env: SMTP_USER, SMTP_PASS (an app password). Optional: FEEDBACK_TO (default SMTP_USER), SMTP_HOST, SMTP_PORT.
import nodemailer from 'nodemailer'

const KINDS = ['bug', 'idea', 'question', 'other']
const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/

/** the mail for one report, or null when the request is not a report */
export function mail(body) {
  const b = body && typeof body === 'object' ? body : {}
  const text = String(b.text || '').slice(0, 40000)
  if (text.trim().length < 10) return null
  const version = String(b.version || '').replace(/[^\w.-]/g, '').slice(0, 20)
  const contact = String(b.contact || '').trim()
  const attachments = (Array.isArray(b.images) ? b.images : [])
    .slice(0, 4)
    .filter((i) => i && /^image\/(png|jpeg)$/.test(i.mime) && typeof i.data === 'string' && /^[A-Za-z0-9+/=]+$/.test(i.data))
    .map((i, n) => ({ filename: `picture-${n + 1}.${i.mime === 'image/png' ? 'png' : 'jpg'}`, content: Buffer.from(i.data, 'base64'), contentType: i.mime }))
  return { subject: `[DevDeck ${version}] ${KINDS.includes(b.kind) ? b.kind : 'other'}`, text, attachments, replyTo: EMAIL.test(contact) ? contact : undefined }
}

// per running instance only: add a Vercel firewall rate limit for a real one
const recent = new Map()
function tooMany(ip, now = Date.now()) {
  const hits = (recent.get(ip) || []).filter((t) => now - t < 600000)
  hits.push(now)
  if (recent.size > 1000) recent.clear()
  recent.set(ip, hits)
  return hits.length > 5
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  // a web page on another site cannot send this content type without permission, which is never given
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return res.status(415).end()
  const { SMTP_USER, SMTP_PASS, SMTP_HOST = 'smtp.gmail.com', SMTP_PORT = '465', FEEDBACK_TO } = process.env
  if (!SMTP_USER || !SMTP_PASS) return res.status(503).json({ ok: false })
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0])) return res.status(429).json({ ok: false })
  const m = mail(req.body)
  if (!m) return res.status(400).json({ ok: false })
  try {
    const transport = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
    await transport.sendMail({ ...m, from: SMTP_USER, to: FEEDBACK_TO || SMTP_USER })
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error('feedback mail failed:', e && e.code)
    return res.status(502).json({ ok: false })
  }
}
