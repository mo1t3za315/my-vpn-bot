/* mo1t3za conf — کلیدساز Curve25519 واقعی (RFC 7748) با BigInt، بدون وابستگی */
"use strict";

const WG_P = (1n << 255n) - 19n;
const WG_A24 = 121665n;
const WG_BASEPOINT = new Uint8Array(32);
WG_BASEPOINT[0] = 9;

function wgBytesToBigIntLE(bytes) {
  let r = 0n;
  for (let i = 31; i >= 0; i--) r = (r << 8n) | BigInt(bytes[i]);
  return r;
}

function wgBigIntToBytesLE(n) {
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) { out[i] = Number(n & 255n); n >>= 8n; }
  return out;
}

function wgMod(a) {
  const r = a % WG_P;
  return r >= 0n ? r : r + WG_P;
}

function wgPowMod(base, exp) {
  let r = 1n, b = wgMod(base);
  while (exp > 0n) {
    if (exp & 1n) r = wgMod(r * b);
    b = wgMod(b * b);
    exp >>= 1n;
  }
  return r;
}

function wgClamp(k) {
  const b = Uint8Array.from(k);
  b[0] &= 248;
  b[31] &= 127;
  b[31] |= 64;
  return b;
}

function x25519(scalarBytes, uBytes) {
  const k = wgBytesToBigIntLE(wgClamp(scalarBytes));
  let u = wgBytesToBigIntLE(uBytes) & ((1n << 255n) - 1n);
  u %= WG_P;

  let x1 = u, x2 = 1n, z2 = 0n, x3 = u, z3 = 1n, swap = 0n;

  for (let t = 254; t >= 0; t--) {
    const kt = (k >> BigInt(t)) & 1n;
    swap ^= kt;
    if (swap === 1n) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }
    swap = kt;

    const a = wgMod(x2 + z2), aa = wgMod(a * a);
    const b = wgMod(x2 - z2), bb = wgMod(b * b);
    const e = wgMod(aa - bb);
    const c = wgMod(x3 + z3), d = wgMod(x3 - z3);
    const da = wgMod(d * a), cb = wgMod(c * b);
    const t1 = wgMod(da + cb), t2 = wgMod(da - cb);

    x3 = wgMod(t1 * t1);
    z3 = wgMod(x1 * wgMod(t2 * t2));
    x2 = wgMod(aa * bb);
    z2 = wgMod(e * wgMod(aa + WG_A24 * e));
  }
  if (swap === 1n) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }

  return wgBigIntToBytesLE(wgMod(x2 * wgPowMod(z2, WG_P - 2n)));
}

function wgRandomBytes(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

function wgBytesToB64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function wgB64ToBytes(b64) {
  const s = atob(b64.trim());
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function wgGeneratePrivateKey() {
  return wgBytesToB64(wgClamp(wgRandomBytes(32)));
}

function wgPublicKeyFromPrivate(privateB64) {
  const priv = wgClamp(wgB64ToBytes(privateB64));
  return wgBytesToB64(x25519(priv, WG_BASEPOINT));
}

function wgGeneratePresharedKey() {
  return wgBytesToB64(wgRandomBytes(32));
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { x25519, wgClamp, wgGeneratePrivateKey, wgPublicKeyFromPrivate, wgGeneratePresharedKey, wgBytesToB64, wgB64ToBytes, WG_BASEPOINT };
}
