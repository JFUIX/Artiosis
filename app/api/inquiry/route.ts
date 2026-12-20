// Configure both variables in Vercel. The sender must be verified in Resend.
const recent = new Map<string, number>()
const fail = (status: number) => Response.json({ accepted: false }, { status })

export async function POST(req: Request) {
  if (req.headers.get('origin') !== new URL(req.url).origin) return fail(403)
  if (!req.headers.get('content-type')?.startsWith('application/json')) return fail(415)
  if (Number(req.headers.get('content-length')) > 24000) return fail(413)
  const data = await req.json().catch(() => null)
  if (!data || typeof data !== 'object') return fail(400)
  const field = (key: string): string => typeof data[key] === 'string' ? data[key].trim() : ''
  const email = field('email')
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || email.length > 254 ||
      !field('name') || !field('service') || !field('details')) return fail(400)
  const body = ['name','email','service','requested-service','budget','details']
    .map(key => key + ': ' + field(key)).join('\n')
  if (body.length > 8000) return fail(413)
  const { RESEND_API_KEY, INQUIRY_FROM } = process.env
  if (!RESEND_API_KEY || !INQUIRY_FROM) return fail(503)
  const ip = req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-forwarded-for') || 'unknown'
  const now = Date.now()
  recent.forEach((until,key) => { if (until <= now) recent.delete(key) })
  if (recent.has(ip)) return fail(429)
  recent.set(ip, now + 30000)
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: INQUIRY_FROM, to: ['info.artiosis@gmail.com'],
        reply_to: email, subject: 'Artiosis website enquiry', text: body }),
      signal: AbortSignal.timeout(8000)
    })
    if (!result.ok || !(await result.json()).id) return fail(502)
    // Primary enquiry delivery is authoritative. A receipt is best-effort and
    // must never cause a successfully delivered enquiry to be reported as failed.
    let confirmationSent = false
    try {
      const receipt = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: INQUIRY_FROM, to: [email], reply_to: 'info.artiosis@gmail.com',
          subject: 'Your Artiosis enquiry has been received',
          text: 'Thank you for considering Artiosis. We will review your requirements, contact you by email to discuss potential solutions, and prepare a tailored estimate. No obligation to proceed.' }),
        signal: AbortSignal.timeout(2500)
      })
      confirmationSent = receipt.ok && Boolean((await receipt.json()).id)
    } catch { /* Primary delivery already succeeded. */ }
    return Response.json({ accepted: true, confirmationSent })
  } catch { return fail(502) }
}
