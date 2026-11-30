import { bilingual as b } from './network.mjs';
import { hex } from './crypto.mjs';
import { packetSteps } from './packet-bytes.mjs';

const copy = {
  title: b('זום אין לחבילה', 'Inside the packet'),
  guide: b('בחרו שלב ואז בית או שדה. הצבע מחבר בין השדה לבין הבתים ששייכים לו.', 'Choose a phase, then a field or byte. Color connects each field to its bytes.'),
  algorithm: b('AES-GCM מחושב בדפדפן', 'AES-GCM computed in your browser'),
  fixture: b('מפתחות ונתונים לדוגמה. התרשים מדמה את המסירה בין הקצוות.', 'Sample data and keys. The diagram simulates delivery between endpoints.'),
  before: b('לפני ההצפנה', 'Before encryption'),
  wire: b('בדרך ברשת', 'On the wire'),
  relay: b('בשרת התיווך', 'At the relay'),
  after: b('אחרי הפענוח', 'After decryption'),
  beforeText: b('אלה הבתים שנקודת השולח יכולה לקרוא לפני ההצפנה.', 'These are the bytes the sender can read before encryption.'),
  wireText: b('צופה בדרך יכול לקרוא את הכותרות הגלויות. תוכן ההודעה זמין כאן כמוצפן.', 'An observer can read the visible headers. Message content is available here as ciphertext.'),
  relayText: b('שרת התיווך קורא את מזהה המסירה ומעביר את אותם בתים מוצפנים למקבל.', 'The relay reads the delivery ID and forwards the same encrypted bytes to the recipient.'),
  afterText: b('נקודת הקצה אימתה את התג ופענחה בפועל את המוצפן. התוכן שחזר תואם לבתים המקוריים.', 'The endpoint verified the tag and actually decrypted the ciphertext. The recovered content matches the original bytes.'),
  standby: b('לחיצת היד מכינה את המפתחות. בחרו שלב בתעבורת הנתונים כדי לבדוק איך ההודעה עוברת.', 'The handshake prepares the keys. Select a data phase to inspect how the message travels.'),
  loading: b('מחשב את הבתים בדפדפן…', 'Computing bytes in your browser…'),
  unavailable: b('בדיקת הבתים המוצפנים דורשת דפדפן עם Web Crypto דרך HTTPS או localhost.', 'The live encrypted bytes require Web Crypto over HTTPS or localhost.'),
  failed: b('חישוב ההצפנה נכשל. רעננו את הדף כדי לנסות שוב.', 'The encryption calculation failed. Reload to try again.'),
  fields: b('שדות במעטפה', 'Envelope fields'),
  bytes: b('בתים', 'bytes'),
  byte: b('בית', 'Byte'),
  index: b('היסט', 'Offset'),
  plaintext: b('התוכן שהקצה קורא', 'Content the endpoint reads'),
  viewOnly: b('שרשרת הבתים ב־Hex', 'Byte sequence in hex'),
  plain: b('תוכן גלוי בקצה', 'Endpoint plaintext'),
  header: b('כותרת או נתון גלוי', 'Visible header or metadata'),
  aad: b('גלוי ומאומת', 'Visible and authenticated'),
  encrypted: b('תוכן מוצפן', 'Ciphertext'),
  tag: b('תג אימות', 'Authentication tag'),
};

const decoder = new TextDecoder();
const offsetHex = (number) => `0x${number.toString(16).padStart(4, '0').toUpperCase()}`;
const byteHex = (number) => number.toString(16).padStart(2, '0').toUpperCase();
const selectedByte = (frame, offset) => {
  if (offset !== null && offset >= 0 && offset < frame.length) return offset;
  return (frame.parts.find((part) => part.kind === 'encrypted' || part.kind === 'plain') ?? frame.parts[0]).offset;
};

export function selectedPacketPart(frame, offset) {
  const index = selectedByte(frame, offset);
  return frame.parts.find((part) => index >= part.offset && index < part.offset + part.bytes.length);
}

function byteGrid(frame, index, lang) {
  return `<div class="byte-grid" data-byte-grid role="group" aria-label="${copy.viewOnly[lang]}" dir="ltr">
    ${frame.parts.map((part) => Array.from(part.bytes, (byte, i) => {
      const offset = part.offset + i;
      return `<button type="button" class="packet-byte" data-packet-byte="${offset}" data-packet-kind="${part.kind}"
        data-focus="packet-byte-${offset}" aria-pressed="${offset === index}" aria-label="${copy.byte[lang]} ${offsetHex(offset)} · ${byteHex(byte)}" tabindex="${offset === index ? 0 : -1}">${byteHex(byte)}</button>`;
    }).join('')).join('')}
  </div>`;
}

export function renderPacketInspector(scenario, stage, trace, offset, lang, t, esc) {
  const label = (key) => t(copy[key]);
  const frame = trace?.frames?.[stage === 'relay' ? 'wire' : stage];
  let body = `<p class="packet-stage-note">${label('standby')}</p>`;
  if (stage) {
    if (!frame) body = `<p class="packet-stage-note" role="status">${label(trace?.status ?? 'loading')}</p>`;
    else {
      const index = selectedByte(frame, offset);
      const selected = selectedPacketPart(frame, index);
      const value = selected.bytes[index - selected.offset];
      const printable = value >= 32 && value <= 126 ? String.fromCharCode(value) : '·';
      const range = `${offsetHex(selected.offset)}–${offsetHex(selected.offset + selected.bytes.length - 1)}`;
      body = `<p class="packet-stage-note">${label(`${stage}Text`)}</p>
        <div class="packet-parts" role="group" aria-label="${label('fields')}">
          ${frame.parts.map((part) => `<button type="button" data-packet-field="${part.offset}" data-focus="packet-field-${part.offset}" data-packet-kind="${part.kind}" aria-pressed="${selected === part}">
            <span class="packet-mark"></span><bdi>${esc(part.name)}</bdi><small>${part.bytes.length} ${label('bytes')}</small>
          </button>`).join('')}
        </div>
        <div class="packet-board">
          <div class="packet-board-head"><h3>${label('viewOnly')}</h3><bdi>${frame.length} ${label('bytes')}</bdi></div>
          ${byteGrid(frame, index, lang)}
          <p class="packet-offset"><span>${label('index')} <bdi>${offsetHex(index)}</bdi></span><code dir="ltr">0x${byteHex(value)} · ${value.toString(2).padStart(8, '0')}₂ · ASCII ${esc(printable)}</code></p>
        </div>
        <div class="packet-field-description" data-packet-kind="${selected.kind}">
          <h3><bdi>${esc(selected.name)}</bdi> <span>${label(selected.kind)}</span></h3>
          <p>${t(selected.description)}</p>
          <code dir="ltr">${range} · ${hex(selected.bytes)}</code>
        </div>
        ${frame.message ? `<div class="packet-cleartext"><h3>${label('plaintext')}</h3><pre dir="auto">${esc(decoder.decode(frame.message))}</pre></div>` : ''}`;
    }
  }
  return `<section class="panel packet-inspector" id="packet-inspector" tabindex="-1" aria-labelledby="packet-heading">
    <div class="packet-heading"><h2 id="packet-heading">${label('title')}</h2><span class="protocol-label">${label('algorithm')}</span></div>
    <p class="packet-guide">${label('guide')}</p>
    <div class="packet-stages" role="group" aria-label="${label('title')}">
      ${Object.entries(packetSteps[scenario]).map(([key, step]) => `<button type="button" class="secondary-button" data-phase="${step}"
        data-focus="packet-stage-${key}" aria-pressed="${stage === key}">${label(key)}</button>`).join('')}
    </div>
    ${body}
    <p class="packet-fixture">${label('fixture')}</p>
  </section>`;
}
