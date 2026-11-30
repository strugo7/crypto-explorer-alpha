const encoder = new TextEncoder();
const decoder = new TextDecoder();
const signingAlgorithm = { name: 'ECDSA', hash: 'SHA-256' };

export const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(' ');

export async function sha256(message) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(message)));
}

export async function encrypt(message) {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, encoder.encode(message)));
  return { key, nonce, ciphertext };
}

export async function decrypt({ key, nonce, ciphertext }) {
  return decoder.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, key, ciphertext));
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
