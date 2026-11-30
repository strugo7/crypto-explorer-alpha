import { bilingual as b } from './network.mjs';
import { openBytes, sealBytes } from './crypto.mjs';

const encode = new TextEncoder();
const tagLength = 16;
const payload = encode.encode('grade=93&record=42');

const bytes = (...values) => Uint8Array.of(...values);
const uint16 = (number) => bytes(number >>> 8, number & 255);
function join(...parts) {
  const all = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    all.set(part, offset);
    offset += part.length;
  }
  return all;
}

function checksum(data) {
  let sum = 0;
  for (let i = 0; i < data.length; i += 2) sum += (data[i] << 8) | (data[i + 1] ?? 0);
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  return uint16(~sum & 0xffff);
}

function ipv4(protocol, source, destination, body, id) {
  const header = join(bytes(0x45, 0), uint16(20 + body.length), uint16(id), bytes(0x40, 0, 64, protocol, 0, 0), source, destination);
  header.set(checksum(header), 10);
  return header;
}

function tcp(source, destination, body) {
  const ports = join(uint16(52344), uint16(443));
  const header = join(ports, bytes(0, 0, 0, 1, 0, 0, 0, 1, 0x50, 0x18, 0x40, 0, 0, 0, 0, 0));
  const pseudoHeader = join(source, destination, bytes(0, 6), uint16(header.length + body.length));
  header.set(checksum(join(pseudoHeader, header, body)), 16);
  return header;
}

const udp = join(uint16(52344), uint16(9000), uint16(8 + payload.length), bytes(0, 0));
const innerIp = ipv4(17, bytes(10, 17, 0, 8), bytes(10, 24, 0, 12), join(udp, payload), 0x42);

function part(name, kind, data, he, en) {
  return { name, kind, bytes: data, description: b(he, en) };
}

const cipherPart = (label, data) => part(label, 'encrypted', data,
  'הבתים שמתקבלים מהצפנה. רק הקצה שמחזיק במפתח יכול לקבל בחזרה את התוכן.',
  'The output bytes of encryption. The endpoint that holds the key can recover the content.');
const tagPart = (label, data) => part(label, 'tag', data,
  'תג האימות מאפשר לזהות שינוי בנתונים המוצפנים או בכותרת שמכוסה באימות.',
  'The authentication tag detects a change to the protected data or the authenticated header.');
const textPart = (label, data) => part(label, 'plain', data,
  'תוכן ההודעה זמין כאן כבתים. בתצוגת הטקסט אפשר לראות את הערך שהיישום קורא.',
  'The message is available here as bytes. The text view shows what the application can read.');
const innerHeader = (data) => part('Inner IPv4 header', 'header', data,
  'כותרת החבילה המקורית, כולל כתובות המקור והיעד הפנימיות.',
  'The original header, including the inner IP source and destination.');
const udpHeader = (data) => part('UDP header', 'header', data,
  'יציאות ו־Length של המקטע. בדוגמה IPv4 מאפשר להשמיט את בדיקת UDP.',
  'UDP ports and length. This IPv4 example uses a zero UDP checksum.');

function frame(parts, message) {
  let length = 0;
  for (const item of parts) {
    item.offset = length;
    length += item.bytes.length;
  }
  return { parts, message, length };
}

async function protect(input, associated, nonce) {
  const record = await sealBytes(input, { nonce, additionalData: associated, length: 128 });
  const clear = await openBytes(record);
  return {
    clear,
    ciphertext: record.ciphertext.slice(0, -tagLength),
    tag: record.ciphertext.slice(-tagLength),
  };
}

async function tls() {
  const request = encode.encode('GET /records/42 HTTP/1.1\r\nHost: school.example\r\n\r\n');
  const input = join(request, bytes(0x17));
  const type = bytes(0x17);
  const version = bytes(0x03, 0x03);
  const length = uint16(input.length + tagLength);
  const header = join(type, version, length);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const { clear, ciphertext, tag } = await protect(input, header, nonce);
  const decoded = clear.slice(0, -1);
  const source = bytes(192, 0, 2, 10);
  const destination = bytes(203, 0, 113, 20);
  const record = join(header, ciphertext, tag);
  const transport = tcp(source, destination, record);
  const network = ipv4(6, source, destination, join(transport, record), 0x44);
  return {
    before: frame([textPart('HTTP request', request)], request),
    wire: frame([
      part('IPv4 header', 'header', network, 'כותרת הרשת גלויה וכוללת את כתובות ה־IP של הדפדפן והשרת.', 'The visible network header includes the browser and server IP addresses.'),
      part('TCP ports', 'header', transport.slice(0, 4), 'יציאת המקור 52344 ויציאת היעד 443 ניתנות לקריאה ברשת.', 'Source port 52344 and destination port 443 are readable on the wire.'),
      part('TCP control fields', 'header', transport.slice(4), 'מספרי רצף ואישור, דגלים ושדות בקרה גלויים. TCP נושא את בתיה של הרשומה שמופיעה אחריהם.', 'Visible sequence and acknowledgment numbers, flags, and control fields. TCP carries the record bytes that follow.'),
      part('Outer ContentType', 'aad', type, '17 בהקסה מציין Application Data במעטפת החיצונית.', 'Hex 17 identifies the outer Application Data record type.'),
      part('Legacy version', 'aad', version, '03 03 הוא ערך התאימות בכותרת, גם כשהחיבור הוא TLS 1.3.', '03 03 is the compatibility value even on a TLS 1.3 connection.'),
      part('Record length', 'aad', length, 'אורך גוף הרשומה, כולל הטקסט המוצפן ותג האימות.', 'Record body length, including ciphertext and the authentication tag.'),
      cipherPart('Encrypted TLSInnerPlaintext', ciphertext),
      tagPart('GCM tag', tag),
    ]),
    after: frame([textPart('HTTP request', decoded)], decoded),
  };
}

async function e2ee() {
  const message = encode.encode('Grade for record 42: 93');
  const routing = uint16(42);
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const { clear, ciphertext, tag } = await protect(message, routing, nonce);
  return {
    before: frame([textPart('Message', message)], message),
    wire: frame([
      part('Routing ID', 'aad', routing, 'שרת התיווך קורא את מזהה המסירה כדי לנתב את המעטפה. המזהה מכוסה גם באימות בדוגמה.', 'The relay reads the delivery ID to route the envelope. The ID is also authenticated in this example.'),
      part('Nonce', 'header', nonce, 'ערך פומבי ייחודי למפתח שמשמש את AES-GCM בעת הפענוח.', 'A public value unique to this key that AES-GCM uses during decryption.'),
      cipherPart('Message ciphertext', ciphertext),
      tagPart('GCM tag', tag),
    ]),
    after: frame([textPart('Message', clear)], clear),
  };
}

async function ipsec() {
  const inner = join(innerIp, udp, payload);
  const pad = (4 - ((inner.length + 2) % 4)) % 4;
  const padding = Uint8Array.from({ length: pad }, (_, i) => i + 1);
  const input = join(inner, padding, bytes(pad, 4));
  const spi = bytes(0, 0, 0x10, 0x2c);
  const seq = bytes(0, 0, 0, 8);
  const explicitIv = crypto.getRandomValues(new Uint8Array(8));
  const salt = crypto.getRandomValues(new Uint8Array(4));
  const { clear, ciphertext, tag } = await protect(input, join(spi, seq), join(salt, explicitIv));
  const outer = ipv4(50, bytes(198, 51, 100, 10), bytes(203, 0, 113, 20), join(spi, seq, explicitIv, ciphertext, tag), 0x43);
  const decoded = clear.slice(0, -(clear.at(-2) + 2));
  const original = (data) => frame([
    innerHeader(data.slice(0, 20)),
    udpHeader(data.slice(20, 28)),
    textPart('UDP payload', data.slice(28)),
  ], data.slice(28));
  return {
    before: original(inner),
    wire: frame([
      part('Outer IPv4 header', 'header', outer, 'נתבים קוראים את כותרת ה־IP החיצונית. היעד בדוגמה הוא 203.0.113.20.', 'Routers read the outer header. In this example the destination is 203.0.113.20.'),
      part('ESP SPI', 'aad', spi, 'מזהה הקשר אבטחתי שהשער המקבל משתמש בו כדי לבחור את פרמטרי ההגנה.', 'The receiving gateway uses this identifier to select the security association.'),
      part('ESP sequence', 'aad', seq, 'מספר רצף שמכוסה באימות ותומך בבדיקה נגד שידור חוזר.', 'An authenticated sequence number that supports replay checks.'),
      part('Explicit IV', 'header', explicitIv, 'השער משלב את הערך שנשלח עם salt מקומי ליצירת nonce של GCM.', 'The gateway combines the transmitted IV with a local salt to construct the GCM nonce.'),
      cipherPart('Protected inner packet + trailer', ciphertext),
      tagPart('ESP ICV', tag),
    ]),
    after: original(decoded),
  };
}

async function link() {
  const destination = bytes(2, 0, 0, 0, 0, 2);
  const source = bytes(2, 0, 0, 0, 0, 1);
  const etherType = bytes(0x08, 0);
  const body = join(etherType, innerIp, udp, payload);
  const pn = bytes(0, 0, 0, 15);
  const sci = join(source, bytes(0, 1));
  const macsecType = bytes(0x88, 0xe5);
  const secTag = join(bytes(0x2c, body.length < 48 ? body.length : 0), pn, sci);
  const { clear, ciphertext, tag } = await protect(body, join(destination, source, macsecType, secTag), join(sci, pn));
  const macAddresses = (kind) => part('MAC addresses', kind, join(destination, source), 'כתובות המקור והיעד של מסגרת ה־Ethernet על הקישור.', 'The Ethernet frame’s source and destination addresses on this link.');
  const original = (data) => frame([
    macAddresses('header'),
    part('Original EtherType', 'header', data.slice(0, 2), '08 00 מסמן שהמסגרת נושאת IPv4.', '08 00 identifies IPv4 as the frame payload.'),
    innerHeader(data.slice(2, 22)),
    udpHeader(data.slice(22, 30)),
    textPart('UDP payload', data.slice(30)),
  ], data.slice(30));
  return {
    before: original(body),
    wire: frame([
      macAddresses('aad'),
      part('MACsec EtherType', 'aad', macsecType, '88 e5 מזהה את המסגרת כמסגרת MACsec.', '88 e5 identifies the frame as MACsec.'),
      part('SecTAG', 'aad', secTag, 'כולל דגלי הגנה, מספר מסגרת ומזהה ערוץ. הערכים נקראים בקצה ומכוסים באימות.', 'Contains protection flags, a packet number, and channel ID. The endpoint reads and authenticates them.'),
      cipherPart('Secure Data', ciphertext),
      tagPart('MACsec ICV', tag),
    ]),
    after: original(clear),
  };
}

const examples = { tls, e2ee, ipsec, link };
export function buildPacketTrace(id) {
  return examples[id]();
}

export const packetSteps = {
  tls: { before: 'prepare', wire: 'data', after: 'decrypt' },
  e2ee: { before: 'compose', wire: 'encrypt', relay: 'relay', after: 'decrypt' },
  ipsec: { before: 'packet', wire: 'tunnel', after: 'exit' },
  link: { before: 'frame', wire: 'protect', after: 'forward' },
};

export function packetStage(scenario, step) {
  return Object.keys(packetSteps[scenario]).find((stage) => packetSteps[scenario][stage] === step);
}
