const COOKIE_NAME = 'admin_session'
const MAX_AGE_S = 7 * 24 * 60 * 60 // 7 hari

interface SessionPayload {
  v: 1
  exp: number // epoch seconds
}

function base64url(bytes: Uint8Array): string {
  const s = btoa(String.fromCharCode(...bytes))
  return s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(input: string): Uint8Array {
  let s = input.replace(/-/g, '+').replace(/_/g, '/')
  while (s.length % 4 !== 0) s += '='
  const raw = atob(s)
  const arr = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
  return arr
}

async function hmacKey(password: string): Promise<CryptoKey> {
  const enc = new Uint8Array(new TextEncoder().encode(password))
  return crypto.subtle.importKey('raw', enc, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
}

async function sign(payload: string, key: CryptoKey): Promise<ArrayBuffer> {
  const enc = new Uint8Array(new TextEncoder().encode(payload))
  return crypto.subtle.sign('HMAC', key, enc)
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false
  let diff = 0
  for (let i = 0; i < a.byteLength; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

export async function createSessionCookie(password: string): Promise<string> {
  const key = await hmacKey(password)
  const now = Math.floor(Date.now() / 1000)
  const payload: SessionPayload = { v: 1, exp: now + MAX_AGE_S }
  const payloadJson = JSON.stringify(payload)
  const payloadEnc = base64url(new TextEncoder().encode(payloadJson))
  const sig = base64url(new Uint8Array(await sign(payloadEnc, key)))
  const token = `${payloadEnc}.${sig}`

  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${MAX_AGE_S}`
}

export async function verifySession(
  cookieHeader: string | null,
  password: string,
): Promise<boolean> {
  if (!cookieHeader) return false
  try {
    const cookies = cookieHeader.split(';').map((c) => c.trim())
    const sessionCookie = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`))
    if (!sessionCookie) return false

    const token = sessionCookie.slice(COOKIE_NAME.length + 1)
    const dotIndex = token.indexOf('.')
    if (dotIndex === -1) return false

    const payloadEnc = token.slice(0, dotIndex)
    const sigReceived = token.slice(dotIndex + 1)
    if (!payloadEnc || !sigReceived) return false

    const key = await hmacKey(password)
    const sigComputed = base64url(new Uint8Array(await sign(payloadEnc, key)))

    const sigReceivedBytes = base64urlDecode(sigReceived)
    const sigComputedBytes = base64urlDecode(sigComputed)

    if (!constantTimeEqual(sigReceivedBytes, sigComputedBytes)) return false

    const payloadBytes = base64urlDecode(payloadEnc)
    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionPayload
    if (payload.v !== 1) return false

    const now = Math.floor(Date.now() / 1000)
    return payload.exp > now
  } catch {
    return false
  }
}
