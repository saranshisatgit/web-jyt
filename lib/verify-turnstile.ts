
/**
 * Server-side Turnstile check (siteverify), called from server actions before
 * a form is forwarded. The secret never reaches the browser.
 *
 * Without TURNSTILE_SECRET_KEY the check is skipped with a warning, so a
 * deploy that is missing the env var doesn't take the contact form down.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  remoteip?: string | null
): Promise<{ ok: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn('[turnstile] TURNSTILE_SECRET_KEY is not set; skipping the check')
    return { ok: true, reason: 'not_configured' }
  }
  if (!token) return { ok: false, reason: 'missing-input-response' }

  const body = new URLSearchParams({ secret, response: token })
  if (remoteip) body.set('remoteip', remoteip)
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      cache: 'no-store',
    })
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] }
    return data.success
      ? { ok: true }
      : { ok: false, reason: (data['error-codes'] || []).join(',') || 'failed' }
  } catch {
    return { ok: false, reason: 'siteverify_unreachable' }
  }
}
