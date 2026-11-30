import { bilingual as b } from './network.mjs';
import { dhExamples, rsaExamples, diffieHellman, integerInRange, rsa } from './key-math.mjs';

const copy = {
  title: b('סימולטור מפתח פומבי', 'Public-key simulator'),
  intro: b('שנו את המספרים ועקבו אחרי המפתחות, ההודעות והחשבון שמאחורי כל תוצאה.', 'Change the numbers and follow the keys, messages, and math behind each result.'),
  mode: b('סוג ההדגמה', 'Demonstration mode'),
  dh: b('הסכמה על מפתח', 'Key agreement'),
  rsa: b('הצפנה במפתח פומבי', 'Public-key encryption'),
  dhIntro: b('אתם ובוב מחליפים מפתחות פומביים. כל צד משלב את המפתח שקיבל עם הערך הפרטי שלו ומגיע לאותו סוד.', 'You and Bob exchange public keys. Each side combines the received key with its private value and arrives at the same secret.'),
  rsaIntro: b('אתם מפרסמים מפתח פומבי. בוב משתמש בו להצפנת מספר, ואתם מפענחים אותו עם המפתח הפרטי.', 'You publish a public key. Bob uses it to encrypt a number, and you recover the number with your private key.'),
  example: b('דוגמה מספרית', 'Number example'),
  yourPrivate: b('המעריך הפרטי שלי', 'My private exponent'),
  bobPrivate: b('המעריך הפרטי של בוב', 'Bob’s private exponent'),
  message: b('המספר שבוב שולח', 'Number Bob sends'),
  run: b('חישוב', 'Calculate'),
  updated: b('תוצאות החישוב עודכנו.', 'Calculation results updated.'),
  inputRange: b('טווח הערכים', 'Allowed range'),
  rangeError: b('הזינו מספר שלם בטווח המוצג.', 'Enter a whole number in the displayed range.'),
  yourPublic: b('המפתח הפומבי שלי', 'My public key'),
  bobPublic: b('המפתח הפומבי של בוב', 'Bob’s public key'),
  onWire: b('מה רואים על הקו?', 'What is visible on the wire?'),
  yourSecret: b('הסוד שחישבתי', 'Secret I computed'),
  bobSecret: b('הסוד שבוב חישב', 'Secret Bob computed'),
  agree: b('אותו סוד בשני הצדדים', 'Both parties got the same secret'),
  whyMatch: b('כל צד מגיע לחזקה של המכפלה בסדר אחר:', 'Each side arrives at the product of the exponents in a different order:'),
  trace: b('המתמטיקה מאחורי החישוב', 'Math behind the calculation'),
  traceIntro: b('שיטת ריבוע וכפל קוראת את ביטי המעריך משמאל לימין. מתחילים ב־1, מרבעים בכל ביט ולוקחים שארית. כשהביט 1, כופלים גם בבסיס ולוקחים שוב שארית.', 'Square-and-multiply reads exponent bits left to right. Start at 1, square and take the remainder for each bit. For a 1 bit, also multiply by the base and take the remainder again.'),
  modulo: b('מה פירוש מודולו?', 'What does modulo mean?'),
  moduloIntro: b('מודולו הוא השארית בחלוקה. כשמחלקים 25 ב־23 מקבלים מנה 1 ושארית 2.', 'Modulo gives the remainder after division. Dividing 25 by 23 gives quotient 1 and remainder 2.'),
  bit: b('ביט', 'Bit'),
  square: b('ריבוע ושארית', 'Square and reduce'),
  multiply: b('כפל אם הביט 1', 'Multiply for a 1 bit'),
  privateKey: b('המפתח הפרטי שלי', 'My private key'),
  ciphertext: b('המוצפן שבוב שולח', 'Ciphertext Bob sends'),
  decrypted: b('המספר שפענחתי', 'Number I recovered'),
  keyDerivation: b('איך חישבנו את המפתח הפרטי?', 'How did we calculate the private key?'),
  rsaExplanation: b('נבחר d כך שהמכפלה של e ו־d תשאיר שארית 1 בחלוקה ב־φ(n). ידע על p ו־q מאפשר לחשב את φ(n) ואת d.', 'Choose d so that e times d leaves remainder 1 modulo φ(n). Knowing p and q makes it possible to calculate φ(n) and d.'),
  dhNote: b('הסוד המשותף הוא חומר גלם לנגזרת מפתחות, והסכמה מאומתת קושרת את המפתח לזהות הצד השני. לאחר מכן אפשר להצפין הודעות עם מפתח סימטרי.', 'The shared secret is input to a key derivation function. Authenticated key agreement binds the exchange to the peer’s identity. A symmetric key can then encrypt messages.'),
  rsaNote: b('זו המחשה של פעולת RSA על מספר קטן. במערכות אמיתיות הצפנת RSA משתמשת במפתחות גדולים ובסכמה תקנית כגון RSA-OAEP.', 'This shows the RSA operation on a small integer. Real RSA encryption uses large keys and a standardized scheme such as RSA-OAEP.'),
  small: b('המספרים כאן קטנים בכוונה כדי שאפשר יהיה לבדוק את החשבון ביד.', 'These values are deliberately small so you can check the arithmetic by hand.'),
  useAes: b('להדגמת הצפנה סימטרית ב־AES-GCM', 'Try the AES-GCM symmetric encryption demo'),
  related: b('לשיעור קריפטוגרפיה במפתח פומבי', 'Open the public-key cryptography lesson'),
};

function initialValues(mode, index) {
  if (mode === 'dh') {
    const { alice, bob } = dhExamples[index];
    return [String(alice), String(bob)];
  }
  return [String(rsaExamples[index].message)];
}

export function keyExample(mode, index = 0) {
  const fields = initialValues(mode, index);
  return { index, fields, submitted: [...fields] };
}

const formula = (base, exponent, modulus, value) =>
  `<code class="key-formula" dir="ltr">${base}<sup>${exponent}</sup> mod ${modulus} = ${value}</code>`;

function tracePanel(calc, name, text, id) {
  const { base, exponent, modulus, steps, value } = calc;
  return `<details class="key-trace" id="${id}" data-key-trace>
    <summary>
      <span>${name}</span>
      ${formula(base, exponent, modulus, value)}
    </summary>
    <p>${text('traceIntro')}</p>
    <code class="key-binary" dir="ltr">${exponent} = (${steps.map((step) => step.bit).join('')})₂</code>
    <table class="key-trace-table">
      <thead><tr><th>${text('bit')}</th><th>${text('square')}</th><th>${text('multiply')}</th></tr></thead>
      <tbody>
        ${steps.map(({ bit, before, squared, remainder }) => `<tr>
          <th scope="row"><code>${bit}</code></th>
          <td>${formula(before, 2, modulus, squared)}</td>
          <td>${bit === '1'
            ? `<code class="key-formula" dir="ltr">${squared} × ${base} mod ${modulus} = ${remainder}</code>`
            : `<code dir="ltr">${remainder}</code>`}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </details>`;
}

function keyCard(title, value, math = '', kind = 'public') {
  return `<section class="key-card" data-key-kind="${kind}">
    <h3>${title}</h3>
    <strong class="key-number" dir="ltr">${value}</strong>
    ${math}
  </section>`;
}

function resultDh(example, values, text) {
  const { prime, generator } = example;
  const [alice, bob] = values;
  const { alicePublic, bobPublic, aliceSecret, bobSecret } = diffieHellman(example, alice, bob);
  return `<div class="key-results" data-key-result="dh">
    <div class="key-pair">
      ${keyCard(text('yourPublic'), `A = ${alicePublic.value}`, formula(generator, alice, prime, alicePublic.value))}
      ${keyCard(text('bobPublic'), `B = ${bobPublic.value}`, formula(generator, bob, prime, bobPublic.value))}
    </div>
    <div class="key-wire"><strong>${text('onWire')}</strong>
      <code dir="ltr">p = ${prime} · g = ${generator} · A = ${alicePublic.value} · B = ${bobPublic.value}</code></div>
    <div class="key-pair">
      ${keyCard(text('yourSecret'), `S = ${aliceSecret.value}`, formula(bobPublic.value, alice, prime, aliceSecret.value), 'private')}
      ${keyCard(text('bobSecret'), `S = ${bobSecret.value}`, formula(alicePublic.value, bob, prime, bobSecret.value), 'private')}
    </div>
    <div class="key-match">
      <strong>${text('agree')}</strong>
      <p>${text('whyMatch')}</p>
      <code class="key-formula" dir="ltr">(g<sup>b</sup>)<sup>a</sup> = g<sup>ba</sup> = g<sup>ab</sup> = (g<sup>a</sup>)<sup>b</sup> mod p</code>
    </div>
    <div class="key-traces"><h3>${text('trace')}</h3>
      ${tracePanel(alicePublic, text('yourPublic'), text, 'dh-public-a')}
      ${tracePanel(bobPublic, text('bobPublic'), text, 'dh-public-b')}
      ${tracePanel(aliceSecret, text('yourSecret'), text, 'dh-secret-a')}
      ${tracePanel(bobSecret, text('bobSecret'), text, 'dh-secret-b')}
    </div>
    <p>${text('dhNote')}</p>
    <p><a class="inline-link" href="#lesson/hybrid">${text('useAes')}</a></p>
  </div>`;
}

function resultRsa(example, [message], text) {
  const result = rsa(example, message);
  const { modulus, totient, publicExponent, privateExponent, ciphertext, recovered } = result;
  const quotient = (publicExponent * privateExponent - 1) / totient;
  return `<div class="key-results" data-key-result="rsa">
    <div class="key-pair">
      ${keyCard(text('yourPublic'), `(n, e) = (${modulus}, ${publicExponent})`, `<code dir="ltr">${example.p} × ${example.q} = ${modulus}</code>`)}
      ${keyCard(text('privateKey'), `(n, d) = (${modulus}, ${privateExponent})`, '', 'private')}
    </div>
    <div class="key-wire"><strong>${text('onWire')}</strong>
      <code dir="ltr">n = ${modulus} · e = ${publicExponent} · c = ${ciphertext.value}</code></div>
    <div class="key-pair">
      ${keyCard(text('ciphertext'), `c = ${ciphertext.value}`, formula(message, publicExponent, modulus, ciphertext.value))}
      ${keyCard(text('decrypted'), `m = ${recovered.value}`, formula(ciphertext.value, privateExponent, modulus, recovered.value), 'private')}
    </div>
    <div class="key-traces"><h3>${text('trace')}</h3>
      <details class="key-trace" id="rsa-private" data-key-trace>
        <summary><span>${text('keyDerivation')}</span><code class="key-formula" dir="ltr">φ(n) = ${totient}</code></summary>
        <p>${text('rsaExplanation')}</p>
        <code class="key-formula" dir="ltr">φ(n) = (${example.p} − 1) × (${example.q} − 1) = ${totient}</code>
        <code class="key-formula" dir="ltr">${publicExponent} × ${privateExponent} = 1 + ${quotient} × ${totient}</code>
      </details>
      ${tracePanel(ciphertext, text('ciphertext'), text, 'rsa-encrypt')}
      ${tracePanel(recovered, text('decrypted'), text, 'rsa-decrypt')}
    </div>
    <p>${text('rsaNote')}</p>
  </div>`;
}

export function keySimulatorTitle(language) {
  return copy.title[language];
}

export function renderKeySimulator(language, mode, state, escape, embedded = false) {
  const text = (key) => escape(copy[key][language]);
  const dh = mode === 'dh';
  const examples = dh ? dhExamples : rsaExamples;
  const example = examples[state.index];
  const min = dh ? 2 : 0;
  const max = dh ? example.prime - 2 : example.p * example.q - 1;
  const values = state.submitted.map((value) => integerInRange(value, min, max));
  const labels = dh ? ['yourPrivate', 'bobPrivate'] : ['message'];
  const invalid = values.includes(null);
  return `<section class="panel demo key-simulator" aria-label="${text('title')}">
    ${embedded ? `<h2>${text('title')}</h2>` : ''}
    <div class="key-modes" role="group" aria-label="${text('mode')}">
      ${['dh', 'rsa'].map((kind) => `<button class="key-mode" type="button" data-key-mode="${kind}" aria-pressed="${mode === kind}" data-focus="key-mode-${kind}">
        <bdi>${kind === 'dh' ? 'Diffie–Hellman' : 'RSA'}</bdi><span>${text(kind)}</span>
      </button>`).join('')}
    </div>
    <p>${text(dh ? 'dhIntro' : 'rsaIntro')}</p>
    <form class="key-form" data-key-form="${mode}" novalidate>
      <label class="key-example">${text('example')}
        <select data-key-example data-focus="key-example" dir="ltr">
          ${examples.map((item, index) => `<option value="${index}" ${state.index === index ? 'selected' : ''}>
            ${dh ? `p = ${item.prime}, g = ${item.generator}` : `p = ${item.p}, q = ${item.q}, e = ${item.exponent}`}
          </option>`).join('')}
        </select>
      </label>
      ${labels.map((label, index) => `<label>${text(label)}
        <input type="text" inputmode="numeric" maxlength="4" name="value-${index}" data-key-input="${index}" data-focus="key-input-${index}" dir="ltr"
          value="${escape(state.fields[index])}" aria-describedby="key-input-hint" ${values[index] === null ? 'aria-invalid="true"' : ''}>
      </label>`).join('')}
      <button class="play-button" type="submit" data-focus="key-submit">${text('run')}</button>
    </form>
    <p class="key-input-hint" id="key-input-hint">${text('inputRange')} <bdi>${min}–${max}</bdi></p>
    ${invalid ? `<p class="feedback retry" data-key-error>${text('rangeError')}</p>` : (dh ? resultDh(example, values, text) : resultRsa(example, values, text))}
    <details class="key-trace key-modulo" id="key-modulo" data-key-trace>
      <summary>${text('modulo')}</summary>
      <p>${text('moduloIntro')}</p><code dir="ltr">25 = 1 × 23 + 2 → 25 mod 23 = 2</code>
    </details>
    <p class="key-note">${text('small')}</p>
    ${embedded ? '' : `<p><a class="inline-link" href="#lesson/public-key">${text('related')}</a></p>`}
  </section>`;
}

export function keySimulatorIntro(language) {
  return copy.intro[language];
}

export function keyFeedback(language, error) {
  return copy[error ? 'rangeError' : 'updated'][language];
}
