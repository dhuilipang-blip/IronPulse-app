export const SESSION_COOKIE = 'ip_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days
const SECRET = 'ironpulse-dev-secret-2026'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: string
}

export type SessionPayload = {
  user: SessionUser
  exp: number
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  const base64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(binary, 'binary').toString('base64')
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(str: string): Uint8Array {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(str.length / 4) * 4, '=')
  const binary = typeof atob === 'function'
    ? atob(base64)
    : Buffer.from(base64, 'base64').toString('binary')
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function encodeString(str: string): Uint8Array {
  return new TextEncoder().encode(str)
}

function decodeString(bytes: Uint8Array): string {
  return new TextDecoder().decode(bytes)
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
}

async function getHmacKey() {
  return crypto.subtle.importKey(
    'raw',
    toArrayBuffer(encodeString(SECRET)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

async function sign(data: string): Promise<string> {
  const key = await getHmacKey()
  const sig = await crypto.subtle.sign('HMAC', key, toArrayBuffer(encodeString(data)))
  return toBase64Url(new Uint8Array(sig))
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const payload: SessionPayload = { user, exp: Date.now() + SESSION_MAX_AGE * 1000 }
  const payloadB64 = toBase64Url(encodeString(JSON.stringify(payload)))
  const sig = await sign(payloadB64)
  return `${payloadB64}.${sig}`
}

export async function verifySessionToken(token: string | undefined | null): Promise<SessionPayload | null> {
  try {
    if (!token) return null
    const dot = token.lastIndexOf('.')
    if (dot <= 0) return null
    const payloadB64 = token.slice(0, dot)
    const sig = token.slice(dot + 1)
    if (!payloadB64 || !sig) return null
    const key = await getHmacKey()
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      toArrayBuffer(fromBase64Url(sig)),
      toArrayBuffer(encodeString(payloadB64))
    )
    if (!ok) return null
    const payload = JSON.parse(decodeString(fromBase64Url(payloadB64))) as SessionPayload
    if (!payload?.user?.email || !payload?.exp) return null
    if (Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: false,
    path: '/',
    maxAge: SESSION_MAX_AGE,
  }
}

export function clearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: false,
    path: '/',
    maxAge: 0,
  }
}
