export const bilingual = (he, en) => ({ he, en });

const b = bilingual;
const layer = (id, name, standard, description, scenarios) => ({ id, name, standard, description, scenarios });

export const layers = [
  layer(7, b('יישום', 'Application'), 'HTTP · E2EE', b('כאן היישום מחליט אם להצפין את ההודעה לפני שתישלח. בהצפנה מקצה לקצה רק המכשירים המורשים מפענחים את התוכן.', 'The application can encrypt the message before sending it. With end-to-end encryption, only authorized endpoint devices decrypt the content.'), ['e2ee', 'tls']),
  layer(6, b('ייצוג', 'Presentation'), 'TLS · Encoding', b('קידוד והצפנה משנים את ייצוג המידע למטרות שונות. ב־HTTPS מעל TCP, ‏TLS מגן על נתוני היישום לפני שהם עוברים ל־TCP.', 'Encoding and encryption change how data is represented for different purposes. With HTTPS over TCP, TLS protects application data before it reaches TCP.'), ['tls']),
  layer(5, b('שיחה', 'Session'), 'Handshake · Keys', b('לחיצת יד מאמתת משתתפים ומכינה מפתחות לשיחה מאובטחת. TLS ממלא תפקידים מכמה שכבות במודל ההסברי.', 'A handshake authenticates participants and prepares keys for a secure conversation. TLS spans several roles in this teaching model.'), ['tls', 'e2ee']),
  layer(4, b('תעבורה', 'Transport'), 'TCP · UDP', b('TCP מעביר את רשומות ה־TLS כזרם בתים. תעבורת HTTPS טיפוסית עדיין חושפת בפועל יציאות TCP ואת דפוסי התנועה לצופה בדרך.', 'TCP carries TLS records as a byte stream. A typical HTTPS connection still exposes TCP ports and traffic patterns to a network observer.'), ['tls']),
  layer(3, b('רשת', 'Network'), 'IP · IPsec', b('במנהרת ESP חבילת ה־IP הפנימית מוגנת בין שערי המנהרה. נתבים בדרך משתמשים בכותרת ה־IP החיצונית.', 'An ESP tunnel protects the inner IP packet between tunnel gateways. Routers along the way use the outer IP header.'), ['ipsec']),
  layer(2, b('קישור נתונים', 'Data Link'), 'Ethernet · MACsec', b('MACsec מגן על מסגרות בקטע Ethernet מוגדר. הגנת Wi-Fi מגינה על הקטע האלחוטי בין התחנה לנקודת הגישה.', 'MACsec protects frames on a defined Ethernet link. Wi-Fi protection secures the wireless hop between a station and its access point.'), ['link']),
  layer(1, b('פיזית', 'Physical'), 'Signals · Bits', b('התווך נושא אותות שמייצגים ביטים. תוכן שהוצפן בשכבה גבוהה יותר עובר כאן כחלק מהאות.', 'The medium carries signals representing bits. Content encrypted at a higher layer travels here as part of that signal.'), ['link', 'tls', 'ipsec', 'e2ee']),
];

const nodes = {
  browser: b('דפדפן', 'Browser'),
  network: b('רשת ציבורית', 'Public network'),
  server: b('שרת יישום', 'Application server'),
  alice: b('מכשיר השולח', 'Sender device'),
  relay: b('שרת ההודעות', 'Messaging relay'),
  bob: b('מכשיר המקבל', 'Recipient device'),
  gatewayA: b('שער ארגון א׳', 'Site A gateway'),
  gatewayB: b('שער ארגון ב׳', 'Site B gateway'),
  switchA: b('מתג א׳', 'Switch A'),
  observer: b('צופה על הקישור', 'Link observer'),
  switchB: b('מתג ב׳', 'Switch B'),
};

const field = (label, value, status, detail) => ({ label, value, status, detail });
const step = (id, title, packet, description, state, direction, fields) => ({ id, title, packet, description, state, direction, fields });
const wire = (label, value, he, en) => field(label, value, 'visible', b(he, en));
const hidden = (label, value, he, en) => field(label, value, 'protected', b(he, en));
const local = (label, value, he, en) => field(label, value, 'endpoint', b(he, en));

export const scenarios = [
  {
    id: 'tls', label: 'TLS 1.3', subtitle: b('הצפנת תעבורה', 'Transport encryption'), layer: 6,
    title: b('גלישה מאובטחת עם TLS', 'Secure browsing with TLS'),
    intro: b('עקבו אחרי הודעה מהדפדפן לשרת, ובדקו מה משתנה מרגע לחיצת היד ועד פענוח ההודעה.', 'Follow a message from browser to server and see what changes between the handshake and decryption.'),
    nodes: [nodes.browser, nodes.network, nodes.server],
    scope: b('בין הדפדפן לשרת שמסיים את TLS', 'Between the browser and the TLS endpoint'),
    readers: b('הדפדפן והשרת בקצה חיבור ה־TLS', 'The browser and the server terminating TLS'),
    metadata: b('כתובות IP, יציאות TCP, גדלים ותזמון', 'IP addresses, TCP ports, sizes and timing'),
    steps: [
      step('hello', b('הצעת חיבור', 'Propose connection'), 'ClientHello', b('הדפדפן מציע גרסה ואלגוריתמים, ושולח חלק ציבורי לחילופי המפתחות. המפתח הפרטי נשאר אצלו.', 'The browser proposes versions and algorithms and sends a public key share. Its private key stays local.'), 'visible', 'forward', [
        wire('Record type', '16', 'סוג רשומת לחיצת יד.', 'Handshake record type.'),
        wire('Handshake type', '01', 'הודעת ClientHello פותחת את המשא ומתן.', 'ClientHello starts negotiation.'),
        wire('Key share', '7a 24 19 5e', 'חלק פומבי שמותר לשלוח ברשת.', 'Public share that can travel on the network.'),
      ]),
      step('keys', b('גזירת מפתחות', 'Derive keys'), 'ServerHello', b('השרת בוחר פרמטרים ומשיב בחלק הציבורי שלו. שני הצדדים גוזרים מפתחות לחיצת יד מאותם ערכים משותפים.', 'The server selects parameters and replies with its public share. Both peers derive handshake keys from the shared secret.'), 'visible', 'backward', [
        wire('Handshake type', '02', 'ServerHello מעביר את הבחירה ואת החלק הציבורי של השרת.', 'ServerHello carries the selection and the server’s public share.'),
        wire('Cipher suite', '13 01', 'בדוגמה השרת בוחר TLS_AES_128_GCM_SHA256.', 'The sample server selects TLS_AES_128_GCM_SHA256.'),
        local('Handshake keys', 'derived locally', 'המפתחות נגזרים בכל צד ונשארים בו.', 'Each side derives and retains its own copy.'),
      ]),
      step('identity', b('אימות השרת', 'Authenticate server'), 'Certificate + Finished', b('אחרי ServerHello הודעות לחיצת היד הבאות מוצפנות. הדפדפן בודק את שרשרת התעודות ואת שם האתר ומוודא שהשרת מחזיק במפתח המתאים.', 'After ServerHello the following handshake messages are encrypted. The browser checks the certificate chain and hostname and verifies that the server holds the corresponding private key.'), 'protected', 'backward', [
        wire('Outer record type', '17', 'הכותרת החיצונית מסמנת רשומה מוצפנת.', 'The outer type marks a protected record.'),
        hidden('Encrypted handshake', '54 83 2b e0', 'התעודה, הוכחת ההחזקה והודעות הסיום נמצאות בתוך רשומות מוצפנות.', 'The certificate, proof of possession and Finished messages travel within encrypted records.'),
      ]),
      step('prepare', b('בקשת HTTP גלויה בדפדפן', 'Plain HTTP request in the browser'), 'HTTP plaintext', b('היישום בונה את בקשת ה־HTTP. הנתיב והכותרות זמינים כבתים בדפדפן בשלב הזה, לפני ש־TLS אורז ומצפין אותם לשליחה.', 'The application builds the HTTP request. Its path and headers are readable as bytes in the browser before TLS wraps and encrypts them for transmission.'), 'endpoint', 'start', [
        local('HTTP request', 'GET /records/42', 'בקשת היישום זמינה כטקסט גלוי אצל השולח.', 'The application request is plaintext at the sender.'),
      ]),
      step('data', b('שליחת מידע מוצפן', 'Send encrypted data'), 'Application Data', b('הדפדפן מצפין ומאמת את בקשת ה־HTTP במפתח התעבורה. תג האימות מאפשר לשרת לזהות שינוי לפני השימוש בתוכן.', 'The browser uses its traffic key to encrypt and authenticate the HTTP request. The tag lets the server detect changes before using the content.'), 'protected', 'forward', [
        wire('Outer record type', '17', 'סוג הרשומה החיצוני נותר גלוי.', 'The outer record type remains visible.'),
        hidden('Encrypted content', 'a7 91 2d f8 39 c4', 'דגימת בתים המייצגת בקשת HTTP מוצפנת.', 'Sample bytes represent an encrypted HTTP request.'),
        wire('Authentication tag', '8d ce 56 01', 'בתים מסוף הרשומה לצורך המחשה. אימותם תלוי במפתח.', 'Illustrative bytes from the record tail. Verifying the tag requires the key.'),
      ]),
      step('decrypt', b('פענוח בשרת', 'Decrypt at server'), 'HTTP request', b('שרת ה־TLS בודק את תג האימות, מפענח את הרשומה ומעביר את הבקשה ליישום. כאן מסתיים גבול ההצפנה של החיבור.', 'The TLS server checks the tag, decrypts the record and passes the request to the application. The connection’s encryption boundary ends here.'), 'endpoint', 'right', [
        local('HTTP request', 'GET /records', 'הבקשה זמינה ליישום אצל השרת שמסיים את החיבור.', 'The application at the TLS terminator can read the request.'),
        local('Authentication', 'tag verified', 'תוכן שעבר אימות זמין לפענוח ולעיבוד.', 'The authenticated plaintext is available for processing.'),
      ]),
    ],
    lesson: 'channels',
  },
  {
    id: 'e2ee', label: 'E2EE', subtitle: b('הצפנה מקצה לקצה', 'End-to-end encryption'), layer: 7,
    title: b('הודעה שרק הנמענים קוראים', 'A message only endpoints can read'),
    intro: b('עקבו אחרי הודעה דרך שרת תיווך, ובדקו אילו מפתחות נדרשים בכל נקודה.', 'Follow a message through a relay and inspect the keys needed at each end.'),
    nodes: [nodes.alice, nodes.relay, nodes.bob],
    scope: b('בין מכשירי המשתתפים המורשים', 'Between the authorized participant devices'),
    readers: b('מכשירי השולח והמקבל', 'The sender and recipient devices'),
    metadata: b('נתוני ניתוב, גודל ותזמון בהתאם למימוש', 'Routing data, sizes and timing, depending on the design'),
    steps: [
      step('identity', b('הכנת מפתח', 'Establish a key'), 'Verified public key', b('מכשיר השולח בודק את הקשר בין המפתח הפומבי לזהות המקבל לפני גזירת מפתח לשיחה.', 'The sender checks the binding between the recipient identity and public key before deriving a conversation key.'), 'visible', 'backward', [
        wire('Public key', '04 83 fe 23', 'חלק מהמפתח הפומבי להמחשה.', 'An illustrative excerpt of public key bytes.'),
        local('Verified identity', 'recipient key', 'אימות הזהות תלוי בפרוטוקול ובשיטת אימות המפתחות.', 'Identity verification depends on the protocol and its key validation method.'),
      ]),
      step('compose', b('הודעה גלויה במכשיר', 'Plaintext on the sender device'), 'Message plaintext', b('המכשיר מכין את תוכן ההודעה כבתים. תוכן זה זמין לשולח לפני יצירת המעטפה שתישלח.', 'The device prepares the message as bytes. The sender can read it before creating the envelope that will be transmitted.'), 'endpoint', 'start', [
        local('Message', 'Grade for record 42: 93', 'התוכן זמין אצל השולח לפני ההצפנה.', 'The content is readable at the sender before encryption.'),
      ]),
      step('encrypt', b('הצפנה במכשיר', 'Encrypt on device'), 'Encrypted message', b('ההודעה מוצפנת במכשיר השולח. השירות מקבל מעטפה עם תוכן מוצפן ונתונים הדרושים למסירה.', 'The sender encrypts on-device. The service receives an envelope with ciphertext and delivery information.'), 'protected', 'left', [
        wire('Routing ID', '2a 04', 'השרת משתמש במזהה כדי למסור את ההודעה.', 'The relay uses this identifier for delivery.'),
        hidden('Ciphertext', 'e5 a1 94 33 7c', 'תוכן ההודעה מוצפן לפני העלאתו לשרת.', 'Message content is encrypted before upload.'),
      ]),
      step('relay', b('מסירה דרך השרת', 'Relay message'), 'Encrypted envelope', b('שרת ההודעות מעביר את המעטפה למכשיר המקבל. אפשר להגן גם על הקישור לשרת באמצעות TLS, כשכבת הגנה נוספת.', 'The relay forwards the envelope to the recipient. TLS can also secure transport to the relay as an additional layer.'), 'protected', 'rightbound', [
        wire('Delivery metadata', 'recipient 42', 'השרת יכול לראות למי למסור את המעטפה בתרחיש הזה.', 'In this example the relay sees where to deliver the envelope.'),
        hidden('Message payload', 'e5 a1 94 33 7c', 'אותו תוכן נשאר מוצפן במעבר דרך השרת.', 'The same content stays encrypted through the relay.'),
      ]),
      step('decrypt', b('פענוח אצל המקבל', 'Decrypt at recipient'), 'Message', b('המכשיר המקבל מאמת את ההודעה ומפענח אותה עם המפתח שבידיו.', 'The recipient device authenticates the message and decrypts it with its key.'), 'endpoint', 'right', [
        local('Message', 'Record ready', 'ההודעה הגלויה מוצגת למקבל.', 'The plaintext message is shown to the recipient.'),
      ]),
    ],
    lesson: 'channels',
  },
  {
    id: 'ipsec', label: 'IPsec', subtitle: b('מנהרת רשת', 'Network tunnel'), layer: 3,
    title: b('חבילת IP בתוך מנהרה', 'An IP packet inside a tunnel'),
    intro: b('עקבו אחרי חבילה בין שני שערי רשת, מכותרת ה־IP הפנימית עד היציאה מהמנהרה.', 'Trace a packet between two gateways, from its inner IP header to the tunnel exit.'),
    nodes: [nodes.gatewayA, nodes.network, nodes.gatewayB],
    scope: b('בין שני שערי המנהרה', 'Between the two tunnel gateways'),
    readers: b('השערים ומי שיש לו גישה לתעבורה מחוץ למנהרה', 'The gateways and parties with access outside the tunnel'),
    metadata: b('כתובות השערים, SPI, מספר רצף וגודל החבילה', 'Gateway addresses, SPI, sequence number and packet size'),
    steps: [
      step('packet', b('חבילה נכנסת', 'Receive an inner packet'), 'Inner IP packet', b('שער א׳ מקבל חבילה מהרשת המקומית ומזהה שמדיניות הרשת מעבירה אותה דרך מנהרת ESP.', 'Gateway A receives a local packet and matches the policy that sends it through an ESP tunnel.'), 'endpoint', 'start', [
        local('Inner destination', '10.24.0.12', 'כתובת היעד ברשת הפנימית.', 'The destination inside the private network.'),
        local('Inner payload', 'IP payload', 'התוכן יקבל הגנה מהשער עד לשער המרוחק.', 'The gateway will protect the content until the remote gateway.'),
      ]),
      step('tunnel', b('עטיפה והצפנה', 'Wrap and encrypt'), 'ESP tunnel packet', b('השער מצפין את החבילה הפנימית, מוסיף כותרת ESP וכותרת IP חיצונית ושולח את התוצאה.', 'The gateway encrypts the inner packet, adds an ESP header and a new outer IP header, and sends it.'), 'protected', 'forward', [
        wire('Outer destination', '203.0.113.20', 'נתבים משתמשים בכתובת השער המרוחק.', 'Routers use the remote gateway address.'),
        wire('ESP SPI', '00 00 10 2c', 'השער המקבל מזהה את הקשר האבטחתי באמצעות שדה זה.', 'The receiving gateway uses the SPI to identify the security association.'),
        wire('Sequence number', '00 00 00 08', 'מספר הרצף תומך בהגנה מפני שליחה חוזרת.', 'The sequence number supports replay protection.'),
        hidden('Inner IP packet', '7c 1a c0 67 bf', 'כותרת ה־IP המקורית והמטען בתוך האזור המוצפן.', 'The original IP header and payload are inside the encrypted region.'),
      ]),
      step('exit', b('יציאה מהמנהרה', 'Exit the tunnel'), 'Inner IP packet', b('השער המרוחק מאמת ומפענח את ESP, ואז מעביר את החבילה המקורית ליעדה. הגנת המנהרה מסתיימת בשער.', 'The remote gateway authenticates and decrypts ESP, then routes the original packet toward its destination. Tunnel protection ends at the gateway.'), 'endpoint', 'right', [
        local('Inner destination', '10.24.0.12', 'השער ניתב שוב לפי היעד הפנימי.', 'The gateway can route by the inner destination again.'),
      ]),
    ],
    lesson: 'channels',
  },
  {
    id: 'link', label: 'MACsec', subtitle: b('הגנת קישור', 'Link protection'), layer: 2,
    title: b('הצפנה על קישור יחיד', 'Encryption across one link'),
    intro: b('עקבו אחרי מסגרת Ethernet בין שני מתגים שמפעילים MACsec. אותו עיקרון של גבול קישור מסייע להבין הגנת Wi-Fi.', 'Follow an Ethernet frame across a MACsec link between two switches. The link boundary also helps explain Wi-Fi protection.'),
    nodes: [nodes.switchA, nodes.observer, nodes.switchB],
    scope: b('בין שני הקצוות המאובטחים של הקישור', 'Between the two security endpoints on this link'),
    readers: b('הקצוות של מקטע ה־MACsec', 'The endpoints of the MACsec link'),
    metadata: b('כתובות MAC חיצוניות, תג MACsec ותזמון', 'Outer MAC addresses, MACsec tag and timing'),
    steps: [
      step('frame', b('מסגרת נכנסת', 'Receive frame'), 'Ethernet frame', b('המתג בוחר להעביר מסגרת בקישור שמוגדר בו MACsec.', 'The switch selects a MACsec-enabled link for this frame.'), 'endpoint', 'start', [
        local('EtherType', '08 00', 'בדוגמה המסגרת נושאת חבילת IPv4.', 'The sample frame carries IPv4.'),
      ]),
      step('protect', b('הגנה על הקישור', 'Protect the link'), 'MACsec frame', b('במצב סודיות, הקצה השולח מצפין את המידע המוגן ושולח את המסגרת עם תג MACsec וערך בדיקת שלמות.', 'With confidentiality enabled, the sending endpoint encrypts the protected data and transmits a frame with a MACsec tag and integrity check value.'), 'protected', 'forward', [
        wire('MACsec EtherType', '88 e5', 'שדה שמזהה את מסגרת ה־MACsec.', 'The visible field identifies a MACsec frame.'),
        wire('SecTAG excerpt', '00 00 00 0f', 'דוגמה למספר מסגרת המופיע בתג.', 'An illustrative packet number carried in the tag.'),
        hidden('Secure data', '71 b5 ce 29', 'דגימת בתים מהחלק המוצפן של המסגרת.', 'Illustrative bytes from the encrypted part of the frame.'),
      ]),
      step('forward', b('מסירה למתג הבא', 'Deliver to peer switch'), 'Ethernet frame', b('המתג המקבל מאמת ומפענח. אם המסגרת ממשיכה בקישור נוסף, רמת ההגנה שם תלויה בתצורת הקישור הבא.', 'The receiving switch authenticates and decrypts. If the frame continues, the next link’s own configuration determines its protection.'), 'endpoint', 'right', [
        local('Restored EtherType', '08 00', 'סוג החבילה המקורי זמין שוב בקצה הקישור.', 'The original payload type is available at the link endpoint.'),
      ]),
    ],
    lesson: 'channels',
  },
];

export function fieldsForLayer(step, layerId) {
  if (layerId === 4) {
    const fromServer = step.direction === 'backward';
    return [
      wire('TCP source port', fromServer ? '443 · 01 bb' : '52344 · cc 78', 'מספר היציאה שממנה נשלח מקטע ה־TCP בדוגמה.', 'The source port of the illustrated TCP segment.'),
      wire('TCP destination port', fromServer ? '52344 · cc 78' : '443 · 01 bb', 'מספר היציאה שאליה ה־TCP מוסר את הבתים.', 'The destination port used by TCP to deliver these bytes.'),
      wire('TCP payload', 'TLS record bytes', 'TCP נושא את בתיה של רשומת TLS. ההצפנה, כשהיא פעילה, מגינה על תוכן הרשומה בשכבה שמעליו.', 'TCP carries TLS record bytes. When encryption is active, it protects the record contents at the layer above.'),
    ];
  }
  if (layerId === 1) {
    return [
      wire('Bit sample', '1010 0111', 'דגימה של ביטים שמקודדים כאות על התווך. לאות עצמו אין הבחנה בין כותרת למטען.', 'A sample of bits encoded as a physical signal. The medium itself does not distinguish header from payload.'),
      wire('Signal timing', 'bit intervals', 'גילוי האות תלוי בשיטת הקידוד ובתזמון של הקישור.', 'Signal detection depends on the encoding and timing of the link.'),
    ];
  }
  return step.fields;
}
