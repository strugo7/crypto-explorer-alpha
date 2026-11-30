export const dhExamples = [
  { prime: 23, generator: 5, alice: 6, bob: 15 },
  { prime: 29, generator: 2, alice: 5, bob: 11 },
  { prime: 47, generator: 5, alice: 8, bob: 19 },
];

export const rsaExamples = [
  { p: 11, q: 17, exponent: 7, message: 42 },
  { p: 17, q: 23, exponent: 3, message: 88 },
  { p: 19, q: 29, exponent: 5, message: 65 },
];

export function modularPower(base, exponent, modulus) {
  let remainder = 1;
  const steps = [];
  for (const bit of exponent.toString(2)) {
    const before = remainder;
    const squared = (before * before) % modulus;
    remainder = bit === '1' ? (squared * base) % modulus : squared;
    steps.push({ bit, before, squared, remainder });
  }
  return { base, exponent, modulus, steps, value: remainder };
}

export function integerInRange(input, min, max) {
  if (!/^\d+$/.test(String(input).trim())) return null;
  const value = Number(input);
  return Number.isSafeInteger(value) && value >= min && value <= max ? value : null;
}

export function diffieHellman({ prime, generator }, alice, bob) {
  const alicePublic = modularPower(generator, alice, prime);
  const bobPublic = modularPower(generator, bob, prime);
  return {
    alicePublic,
    bobPublic,
    aliceSecret: modularPower(bobPublic.value, alice, prime),
    bobSecret: modularPower(alicePublic.value, bob, prime),
  };
}

export function rsa({ p, q, exponent }, message) {
  const modulus = p * q;
  const totient = (p - 1) * (q - 1);
  let privateExponent = 1;
  while ((exponent * privateExponent) % totient !== 1) {
    privateExponent += 1;
    if (privateExponent >= totient) throw new RangeError('Public exponent must be coprime to the totient.');
  }
  const ciphertext = modularPower(message, exponent, modulus);
  return {
    modulus,
    totient,
    publicExponent: exponent,
    privateExponent,
    ciphertext,
    recovered: modularPower(ciphertext.value, privateExponent, modulus),
  };
}
