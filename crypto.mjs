const encoder = new TextEncoder();
const decoder = new TextDecoder();
const signingAlgorithm = { name: 'ECDSA', hash: 'SHA-256' };

export const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(' ');

export async function sha256(message) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(message)));
}

function gcm(nonce, additionalData) {
  const parameters = { name: 'AES-GCM', iv: nonce };
  if (additionalData !== undefined) parameters.additionalData = additionalData;
  return parameters;
}

export async function sealBytes(bytes, { nonce = crypto.getRandomValues(new Uint8Array(12)), additionalData, length = 256 } = {}) {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length }, false, ['encrypt', 'decrypt']);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(gcm(nonce, additionalData), key, bytes));
  return { key, nonce, additionalData, ciphertext };
}

export async function openBytes({ key, nonce, additionalData, ciphertext }) {
  return new Uint8Array(await crypto.subtle.decrypt(gcm(nonce, additionalData), key, ciphertext));
}

export function encrypt(message) {
  return sealBytes(encoder.encode(message));
}

export async function decrypt(record) {
  return decoder.decode(await openBytes(record));
}

export async function sign(message) {
  const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  const signature = new Uint8Array(await crypto.subtle.sign(signingAlgorithm, privateKey, encoder.encode(message)));
  return { publicKey, signature };
}

export function verify(message, { publicKey, signature }) {
  return crypto.subtle.verify(signingAlgorithm, publicKey, signature, encoder.encode(message));
}

export function flipFirstByte(bytes) {
  const changed = bytes.slice();
  changed[0] ^= 1;
  return changed;
}
