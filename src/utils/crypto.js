/**
 * 需过滤的微信/第三方回调冗余参数黑名单
 */
export const IGNORED_PARAMS = ['code', 'state', 'appid', 'svapid', 'connect_redirect']

export function isIgnoredParam(key = '') {
  return IGNORED_PARAMS.includes(String(key).toLowerCase())
}

/**
 * 简单前端防篡改签名与Token解析工具
 */
export function generateRandomToken() {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

export function parseQueryParams(search = window.location.search) {
  const params = new URLSearchParams(search)
  const result = {}
  for (const [key, value] of params.entries()) {
    if (!isIgnoredParam(key)) {
      result[key] = value
    }
  }
  return result
}

export function buildQueryString(params = {}) {
  const urlParams = new URLSearchParams()
  Object.keys(params).forEach(key => {
    if (!isIgnoredParam(key) && params[key] !== undefined && params[key] !== null) {
      urlParams.append(key, params[key])
    }
  })
  return urlParams.toString()
}

export function cleanSearchParams(searchParams) {
  const clean = new URLSearchParams()
  searchParams.forEach((val, key) => {
    if (!isIgnoredParam(key)) {
      clean.append(key, val)
    }
  })
  return clean
}

const VERSION_1 = 0x01
const SALT_LEN = 4
const MAC_LEN = 2
const MIN_BYTES_LEN = 1 + SALT_LEN + MAC_LEN
const SECRET_KEY = 'infohub_dp_qr_2026_k9m'
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]

function rotr(val, bits) {
  return (val >>> bits) | (val << (32 - bits))
}

function sha256Bytes(bytes) {
  const len = bytes.length
  const paddedLen = Math.ceil((len + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(bytes, 0)
  padded[len] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 8, (len >>> 29) & 0x07, false)
  view.setUint32(paddedLen - 4, (len << 3) >>> 0, false)

  let [h0, h1, h2, h3, h4, h5, h6, h7] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]
  const w = new Int32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getInt32(offset + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7]
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) | 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) | 0
      h = g; g = f; f = e; e = (d + temp1) | 0
      d = c; c = b; b = a; a = (temp1 + temp2) | 0
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0
  }

  const out = new Uint8Array(32)
  const outView = new DataView(out.buffer)
  ;[h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => outView.setUint32(idx * 4, val >>> 0, false))
  return out
}

const KEY_BYTES = new TextEncoder().encode(SECRET_KEY)

function concatBytes(...arrays) {
  const out = new Uint8Array(arrays.reduce((sum, a) => sum + a.length, 0))
  let offset = 0
  for (const a of arrays) {
    out.set(a, offset)
    offset += a.length
  }
  return out
}

function base64UrlEncode(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const has1 = i + 1 < bytes.length
    const has2 = i + 2 < bytes.length
    const triplet = (b0 << 16) | ((has1 ? bytes[i + 1] : 0) << 8) | (has2 ? bytes[i + 2] : 0)
    out += B64_CHARS[(triplet >>> 18) & 0x3f] + B64_CHARS[(triplet >>> 12) & 0x3f]
    if (has1) out += B64_CHARS[(triplet >>> 6) & 0x3f]
    if (has2) out += B64_CHARS[triplet & 0x3f]
  }
  return out
}

function base64UrlDecode(str) {
  const clean = String(str || '').trim().replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
  if (!clean || clean.length % 4 === 1) return null
  const out = []
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = B64_CHARS.indexOf(clean[i])
    const c1 = B64_CHARS.indexOf(clean[i + 1])
    const c2 = i + 2 < clean.length ? B64_CHARS.indexOf(clean[i + 2]) : -1
    const c3 = i + 3 < clean.length ? B64_CHARS.indexOf(clean[i + 3]) : -1
    if (c0 < 0 || c1 < 0 || (i + 2 < clean.length && c2 < 0) || (i + 3 < clean.length && c3 < 0)) return null
    const triplet = (c0 << 18) | (c1 << 12) | ((c2 >= 0 ? c2 : 0) << 6) | (c3 >= 0 ? c3 : 0)
    out.push((triplet >>> 16) & 0xff)
    if (c2 >= 0) out.push((triplet >>> 8) & 0xff)
    if (c3 >= 0) out.push(triplet & 0xff)
  }
  return new Uint8Array(out)
}

function xorWithKeystream(salt, inputBytes) {
  const output = new Uint8Array(inputBytes.length)
  let offset = 0
  let counter = 0
  while (offset < inputBytes.length) {
    const block = sha256Bytes(concatBytes(KEY_BYTES, salt, new Uint8Array([counter & 0xff])))
    const len = Math.min(block.length, inputBytes.length - offset)
    for (let i = 0; i < len; i++) output[offset + i] = inputBytes[offset + i] ^ block[i]
    offset += len
    counter++
  }
  return output
}

export function encryptScanParams({ deptId = '', scan = '', id = '', materialId = '', brokerageUserId = '' } = {}) {
  const cleanVal = (v) => (v === undefined || v === null ? '' : String(v).trim().replace(/\|/g, ''))
  const payload = [cleanVal(deptId), cleanVal(scan), cleanVal(id || materialId), cleanVal(brokerageUserId)].join('|')
  const plainBytes = new TextEncoder().encode(payload)
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN))
  const mac = sha256Bytes(concatBytes(KEY_BYTES, salt, plainBytes)).slice(0, MAC_LEN)
  const cipherBytes = xorWithKeystream(salt, concatBytes(plainBytes, mac))
  return base64UrlEncode(concatBytes(new Uint8Array([VERSION_1]), salt, cipherBytes))
}

export function decryptScanParams(token) {
  if (!token || typeof token !== 'string') return null
  try {
    const raw = base64UrlDecode(token)
    if (!raw || raw.length < MIN_BYTES_LEN || raw[0] !== VERSION_1) return null
    const salt = raw.slice(1, 1 + SALT_LEN)
    const dataBytes = xorWithKeystream(salt, raw.slice(1 + SALT_LEN))
    const plainLen = dataBytes.length - MAC_LEN
    const plainBytes = dataBytes.slice(0, plainLen)
    const expectedMac = sha256Bytes(concatBytes(KEY_BYTES, salt, plainBytes)).slice(0, MAC_LEN)
    for (let i = 0; i < MAC_LEN; i++) {
      if (dataBytes[plainLen + i] !== expectedMac[i]) return null
    }
    const parts = new TextDecoder().decode(plainBytes).split('|')
    if (parts.length < 4) return null
    return {
      deptId: parts[0] || '',
      scan: parts[1] || '',
      id: parts[2] || '',
      materialId: parts[2] || '',
      brokerageUserId: parts[3] || ''
    }
  } catch {
    return null
  }
}
