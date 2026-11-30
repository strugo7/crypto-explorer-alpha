import { bilingual as b } from './network.mjs';

const fact = (title, text) => ({ title, text });
const choice = (label, feedback) => ({ label, feedback });
export const question = (prompt, correct, options) => ({ prompt, correct, options });

export const lessons = [
  {
    id: 'foundations', title: b('יסודות הקריפטוגרפיה', 'Cryptographic foundations'), term: 'Security properties',
    source: [1, 'Introduction to Cryptography', '9–17, 20–23'], scenario: 'tls', layer: 6, demo: 'aes',
    objective: b('להתאים מנגנון קריפטוגרפי לתכונת האבטחה שאנחנו צריכים.', 'Match a cryptographic mechanism to the property the system needs.'),
    intro: b('נניח שמערכת אוניברסיטאית שולחת גיליון ציונים ברשת. לפני שבוחרים אלגוריתם, מגדירים מה עלול לקרות למידע ומי אמור לקבל אותו.', 'Suppose a university system sends a grade report over a network. Before choosing an algorithm, decide what can happen to the data and who should receive it.'),
    facts: [
      fact(b('סודיות', 'Confidentiality'), b('הצפנה הופכת את ההודעה לנתונים שרק מי שבידו מפתח מתאים יכול לפענח.', 'Encryption transforms the message into data that can be decrypted with the appropriate key.')),
      fact(b('שלמות ומקור', 'Integrity and origin'), b('תג אימות מבוסס מפתח או חתימה מאפשרים לבדוק אם ההודעה השתנתה ומי יכול היה להפיק את האימות.', 'A keyed tag or a signature can detect changes and establish who could have produced the authentication evidence.')),
      fact(b('מנגנון, פרוטוקול ומערכת', 'Primitive, protocol and system'), b('AES הוא מנגנון. TLS משלב מנגנונים וכללי תקשורת. המערכת מוסיפה החלטות כמו היכן השרת מסיים TLS ומי רשאי לקרוא את הנתונים.', 'AES is a primitive. TLS combines primitives with communication rules. The system decides where TLS terminates and who may read the data.')),
    ],
    quiz: question(b('מה נדרש כדי שצופה ברשת לא יוכל לקרוא את הציונים?', 'What prevents a network observer from reading the grades?'), 1, [
      choice(b('קידוד Base64', 'Base64 encoding'), b('כל מי שרואה את הקידוד יכול להמיר אותו חזרה.', 'Anyone who sees the encoding can reverse it.')),
      choice(b('הצפנה עם מפתח מתאים', 'Encryption with an appropriate key'), b('התוכן נשאר חסוי ממי שאין לו את המפתח.', 'The content stays confidential to observers without the key.')),
      choice(b('גיבוב ללא מפתח', 'An unkeyed hash'), b('גיבוב מפיק טביעת אצבע. כדי להעביר תוכן שהמקבל יוכל לשחזר נדרשת הצפנה.', 'Hashing creates a fingerprint. Use encryption to carry content the recipient can recover.')),
    ]),
  },
  {
    id: 'policy', title: b('מדיניות ותקנים', 'Policy and standards'), term: 'Cryptographic policy',
    source: [2, 'Encryption Policy and Standard', '9–20'], scenario: 'tls', layer: 6, demo: 'policy',
    objective: b('להפוך דרישת אבטחה למדיניות שאפשר לבדוק בפועל.', 'Turn a security requirement into a policy that can be checked.'),
    intro: b('״להצפין מידע רגיש״ הוא יעד. מדיניות הופכת אותו לכללים על סיווג מידע, היכן להגן עליו, מי מחזיק במפתחות ומה עושים כשצריך לשנות תצורה.', '“Encrypt sensitive data” is a goal. Policy makes it actionable through data classification, protection locations, key ownership and change procedures.'),
    facts: [
      fact(b('סיווג והקשר', 'Classification and context'), b('ממפים איזה מידע רגיש, היכן הוא נשמר, באילו ערוצים הוא עובר ומתי הוא נחשף לעיבוד.', 'Identify what is sensitive, where it is stored, which channels carry it and when processing exposes it.')),
      fact(b('בחירת פרופיל', 'Choose a profile'), b('פרופיל קובע גרסאות, אלגוריתמים, מצבי פעולה, אורכי מפתח ואופן האימות. שם האלגוריתם הוא רק אחד מהפרטים.', 'A profile specifies versions, algorithms, modes, key lengths and authentication. The algorithm name is one part of the profile.')),
      fact(b('מחזור חיים', 'Lifecycle'), b('מגדירים אחריות ליצירה, אחסון, החלפה, ביטול ושחזור מפתחות, ומתעדים בדיקות שהמערכת עומדת בדרישות.', 'Assign responsibility for generation, storage, rotation, revocation and recovery, and record evidence that the system meets the rules.')),
    ],
    quiz: question(b('איזה פרופיל אפשר לאכוף ולבדוק לאורך זמן?', 'Which profile can be enforced and checked over time?'), 2, [
      choice(b('״כל הנתונים חייבים להיות מוצפנים״', '“All data must be encrypted”'), b('זו דרישה כללית. בדיקה דורשת הגדרות של תצורה ואחריות.', 'That is a broad requirement. Verification requires configuration and ownership details.')),
      choice(b('״השתמשו ב־AES״', '“Use AES”'), b('חסרים מצב הפעולה, כללי nonce וניהול מחזור חיי המפתח.', 'Mode, nonce rules and key lifecycle are still unspecified.')),
      choice(b('פרופיל שמגדיר מצב, nonce, בעלות על מפתחות ובדיקות', 'A profile defining mode, nonce, key ownership and verification'), b('אפשר למדוד עמידה בכל כלל ולשייך אחריות למי שמיישם אותו.', 'Each rule can be verified and assigned to an accountable owner.')),
    ]),
  },
  {
    id: 'channels', title: b('תקשורת מאובטחת ו־E2EE', 'Secure channels and E2EE'), term: 'TLS · IPsec · E2EE',
    source: [3, 'Secure Communication and E2EE', '5–19, 21–23'], scenario: 'tls', layer: 6, demo: 'boundary',
    objective: b('לזהות מי יכול לקרוא את ההודעה בכל גבול הצפנה.', 'Identify who can read a message at each encryption boundary.'),
    intro: b('כדי לדעת מי יכול לקרוא הודעה, מציבים על התרשים את הקצוות שמחזיקים במפתחות ובודקים היכן מתרחש הפענוח. TLS, מנהרת רשת והצפנה מקצה לקצה פותרים בעיות שונות.', 'Find the endpoints holding the keys and locate the decryption point. TLS, a network tunnel and end-to-end encryption answer different needs.'),
    facts: [
      fact(b('TLS', 'TLS'), b('מגן על מידע בתנועה בין קצוות החיבור. שרת שמסיים TLS מקבל את התוכן הגלוי.', 'Protects data in transit between connection endpoints. The server terminating TLS receives plaintext.')),
      fact(b('VPN', 'VPN'), b('מגן על קטע תעבורה בין קצוות המנהרה. ב־IPsec במצב מנהרה, כתובות החבילה הפנימית מוגנות והכותרת החיצונית מאפשרת ניתוב.', 'Protects traffic between the tunnel endpoints. In IPsec tunnel mode the inner packet addresses are protected, and the outer header enables routing.')),
      fact(b('E2EE', 'E2EE'), b('ההצפנה חלה בין מכשירים מורשים. שירות ההודעות יכול להעביר טקסט מוצפן, וחלק מנתוני הניתוב והשימוש עדיין גלויים לו.', 'Encryption applies between authorized devices. A relay can deliver ciphertext while retaining some routing and usage metadata.')),
    ],
    quiz: question(b('איזו הגנה נדרשת אם שרת ההודעות צריך למסור הודעות בלי לקרוא אותן?', 'What protection lets a messaging relay deliver messages without reading them?'), 1, [
      choice(b('TLS מכל מכשיר לשרת התיווך', 'TLS from each device to the relay'), b('שרת שמסיים את שני חיבורי ה־TLS יכול לקרוא את ההודעה.', 'A relay terminating both TLS connections can read the message.')),
      choice(b('הצפנת התוכן במכשיר למכשיר המקבל', 'Encrypt on the sender device for the recipient device'), b('מפתחות התוכן נשארים במכשירי ההשתתפות המורשים.', 'Content keys stay with the authorized participant devices.')),
      choice(b('VPN ששערו שרת ההודעות', 'A VPN terminating at the relay'), b('השרת יכול לגשת למטען לאחר היציאה מהמנהרה.', 'The server can access the payload after tunnel decapsulation.')),
    ]),
  },
  {
    id: 'hybrid', title: b('הצפנה סימטרית ואסימטרית', 'Symmetric and asymmetric encryption'), term: 'AES · Hybrid encryption',
    source: [4, 'Symmetric and Asymmetric Encryption', '4–7, 9–19'], scenario: 'tls', layer: 6, demo: 'aes',
    objective: b('לעקוב אחרי החלוקה בין הצפנת התוכן להקמת מפתח במערכת היברידית.', 'Trace how a hybrid system splits content encryption from key establishment.'),
    intro: b('כששולחים קובץ גדול, נוח להצפין אותו במפתח סימטרי. השאלה היא איך המקבל מקבל גישה למפתח כשאין סוד משותף מראש.', 'An efficient symmetric key can encrypt a large file. The question is how the recipient can access that key without a pre-shared secret.'),
    facts: [
      fact(b('מפתח משותף', 'Shared key'), b('בהצפנה סימטרית הצדדים משתמשים במפתח משותף. אלגוריתמים כמו AES מתאימים להצפנת נפחי נתונים גדולים.', 'Symmetric encryption uses a shared key. Algorithms such as AES are suitable for bulk data.')),
      fact(b('זוג מפתחות', 'A key pair'), b('מפתח פומבי יכול לשמש לעטיפת מפתח או לחילופי מפתחות, בהתאם למנגנון. יש לאמת את הזיקה בין המפתח לזהות.', 'A public key can support key wrapping or key agreement, depending on the mechanism. Validate its binding to the identity.')),
      fact(b('שילוב', 'Combine the mechanisms'), b('במערכת היברידית מצפינים את הקובץ במפתח סימטרי, ומגינים על הגישה למפתח באמצעות מנגנון אסימטרי או שירות מפתחות.', 'A hybrid design encrypts the file with a symmetric key and protects access to that key using an asymmetric mechanism or a key service.')),
    ],
    quiz: question(b('מה מצפינים עם AES-GCM בשיתוף קובץ היברידי?', 'What does AES-GCM encrypt in a hybrid file-sharing design?'), 0, [
      choice(b('את תוכן הקובץ', 'The file content'), b('מפתח סימטרי מגן על התוכן, ומנגנון נפרד מגן על הגישה למפתח.', 'A symmetric key protects the data, while a separate mechanism protects access to the key.')),
      choice(b('רק את המפתח הפומבי', 'Only the public key'), b('המפתח הפומבי מיועד להפצה. תוכן הקובץ הוא המידע הדורש סודיות.', 'The public key is intended for distribution. The file contents need confidentiality.')),
      choice(b('את זהות המקבל בלבד', 'Only the recipient identity'), b('העברת מפתח לנמען דורשת אימות זהות והגנה על התוכן עצמו.', 'Delivering a key to a recipient requires identity verification and protection of the content itself.')),
    ]),
  },
  {
    id: 'trust', title: b('אימות, חתימות ותעודות', 'Authentication, signatures and certificates'), term: 'ECDSA · PKI',
    source: [5, 'Authentication Signatures and Certificates', '6–20'], scenario: 'tls', layer: 5, demo: 'signature',
    objective: b('להפריד בין בדיקת החתימה לבין האמון בזהות שקשורה למפתח.', 'Separate signature verification from trust in the identity bound to the key.'),
    intro: b('חתימה מוכיחה שמי שהחזיק במפתח החתימה חתם על הנתונים האלה. כדי לדעת מיהו בעל המפתח נדרשת ראיה נוספת, למשל תעודה שנבדקה מול שרשרת אמון.', 'A valid signature shows that the holder of the signing key signed these bytes. Identifying that key holder requires additional evidence, such as a certificate validated through a chain of trust.'),
    facts: [
      fact(b('מפתח פרטי ופומבי', 'Private and public key'), b('חותמים במפתח הפרטי ומאמתים במפתח הפומבי. שינוי במסמך אחרי החתימה גורם לאימות להיכשל.', 'Sign with the private key and verify with the public key. Editing the document after signing makes verification fail.')),
      fact(b('שרשרת אמון', 'Chain of trust'), b('תעודת השרת מקשרת בין זהות למפתח. הלקוח בונה שרשרת עד לעוגן אמון שהוגדר מראש.', 'The server certificate binds an identity to a key. The client builds a chain to a configured trust anchor.')),
      fact(b('בדיקות בהקשר', 'Context-specific checks'), b('הלקוח בודק, בין היתר, שם מארח, תוקף, שימושים מותרים ומדיניות ביטול מתאימה.', 'The client checks the hostname, validity period, allowed uses and applicable revocation policy, among other conditions.')),
    ],
    quiz: question(b('תעודת השרת חתומה על ידי CA אמין אבל השם בה שונה מכתובת האתר. מה הדפדפן צריך לעשות?', 'A trusted CA signed the certificate, but it names a different host. What should the browser do?'), 2, [
      choice(b('להמשיך כי ה־CA אמין', 'Continue because the CA is trusted'), b('שרשרת אמון לבדה אינה מקשרת את המפתח לשם המבוקש.', 'A trusted chain alone does not bind the key to the requested host.')),
      choice(b('להמשיך אם החיבור מוצפן', 'Continue if the connection is encrypted'), b('הצפנה לבדה אינה מאמתת שניגשנו לשרת שהתכוונו אליו.', 'Encryption alone cannot establish that this is the intended server.')),
      choice(b('לדחות את התעודה עבור שם האתר', 'Reject the certificate for this host'), b('שם המארח הוא חלק מהזהות שהלקוח חייב לאמת.', 'The hostname is part of the identity the client must verify.')),
    ]),
  },
  {
    id: 'hash', title: b('גיבוב ועמידות להתנגשויות', 'Hash functions and collision resistance'), term: 'SHA-256 · HMAC',
    source: [6, 'Hash Functions and Collision Resistance', '4–19'], scenario: 'tls', layer: 5, demo: 'hash',
    objective: b('לבדוק שלמות נתונים ולזהות מתי נדרש גם אימות מקור.', 'Check data integrity and recognize when origin authentication is also required.'),
    intro: b('פונקציית גיבוב מפיקה טביעת אצבע באורך קבוע מקלט באורך משתנה. אף ששינוי קטן בדרך כלל משנה ביטים רבים בפלט, הגיבוב לבדו אינו מספר מי יצר את הקלט.', 'A hash function produces a fixed-length fingerprint from variable-length input. A small edit typically changes many output bits, but the digest alone tells you nothing about who produced the input.'),
    facts: [
      fact(b('עמידות להתנגשויות', 'Collision resistance'), b('נתונים שונים יכולים לתת אותה טביעת אצבע. התכונה הנדרשת היא שיהיה קשה מעשית למצוא זוג כזה.', 'Different inputs can share a digest. The required property is that finding such a pair is computationally difficult.')),
      fact(b('טביעת אצבע מול HMAC', 'Digest and HMAC'), b('משווים גיבוב לערך ייחוס ממקור אמין. HMAC מוסיף מפתח משותף כדי לאמת הודעות בפני מי שאינו מחזיק במפתח.', 'Compare a digest with a reference from a trusted source. HMAC adds a shared key so outsiders cannot generate valid tags.')),
      fact(b('אחסון סיסמאות', 'Password storage'), b('לסיסמאות משתמשים במנגנון ייעודי ואיטי עם salt ייחודי. העלות לכל ניחוש נבחרת בהתאם למערכת.', 'Use a dedicated, deliberately costly password hashing scheme with a unique salt. Tune the cost per guess to the system.')),
    ],
    quiz: question(b('האם SHA-256 פומבי שנשלח יחד עם הודעת API מאמת את השולח?', 'Does a public SHA-256 digest sent with an API message authenticate the sender?'), 1, [
      choice(b('כן, כי קשה למצוא התנגשות', 'Yes, because collisions are hard to find'), b('מי שמשנה את ההודעה יכול ליצור גיבוב חדש לטקסט החדש.', 'Someone who changes the message can compute a new digest for the new text.')),
      choice(b('כדי לאמת מקור נשתמש ב־HMAC או בחתימה מתאימה', 'Use HMAC or an appropriate signature for origin authentication'), b('אימות המקור תלוי במפתח שממנו נגזר תג האימות או נוצרה החתימה.', 'Origin authentication depends on the key used to create the tag or signature.')),
    ]),
  },
  {
    id: 'public-key', title: b('קריפטוגרפיה במפתח פומבי', 'Public-key cryptography'), term: 'DH · RSA · ECC',
    source: [7, 'Public Key Cryptography', '6–19, 21–23'], scenario: 'tls', layer: 5, demo: 'exchange',
    objective: b('להבדיל בין הסכמה על מפתח לבין אימות הצד השני.', 'Distinguish key agreement from authentication of the other party.'),
    intro: b('Diffie–Hellman מאפשר לשני צדדים לגזור סוד משותף אחרי החלפת נתונים פומביים. אימות הנתונים הפומביים הוא חלק נפרד מהפרוטוקול.', 'Diffie–Hellman lets peers derive a shared secret after exchanging public values. Authentication of those values is a separate part of the protocol.'),
    facts: [
      fact(b('ערכים פומביים וסודיים', 'Public and private values'), b('כל צד שומר ערך פרטי ומשדר ערך פומבי. לאחר ההחלפה כל צד מחשב את אותה תוצאה באופן מקומי.', 'Each party keeps a private value and transmits a public one. After the exchange both compute the same result locally.')),
      fact(b('אימות המפתח הפומבי', 'Authenticate the public key'), b('תעודה והוכחת החזקת מפתח, או מנגנון אמון אחר, קושרות את ההחלפה לצד שאליו התכוונו.', 'A certificate and proof of key possession, or another trust mechanism, bind the exchange to the intended peer.')),
      fact(b('מנגנונים ייעודיים', 'Distinct mechanisms'), b('ECDH משמש להסכמה על מפתח, ECDSA לחתימות. RSA יכול לשמש בתכניות ייעודיות להצפנה או לחתימה עם ריפוד מתאים.', 'ECDH provides key agreement, while ECDSA provides signatures. RSA can be used in distinct encryption or signing schemes with suitable padding.')),
    ],
    quiz: question(b('מה חסר להסכמת Diffie–Hellman פומבית כדי לוודא שזה הצד המבוקש?', 'What is needed to ensure a public Diffie–Hellman exchange is with the intended peer?'), 0, [
      choice(b('אימות הערכים או התמליל מול זהות מאומתת', 'Authenticate the values or transcript against a verified identity'), b('כך מקשרים את הסוד שנגזר לשותף הנכון בשיחה.', 'This binds the derived secret to the intended peer.')),
      choice(b('שידור הסוד המשותף לבדיקה', 'Transmit the shared secret for checking'), b('כל צד גוזר את הסוד מקומית. שידורו חושף את החומר הסודי.', 'Each party derives the secret locally. Sending it exposes secret material.')),
    ]),
  },
  {
    id: 'blocks', title: b('צופני בלוקים ומצבי פעולה', 'Block ciphers and modes of operation'), term: 'AES · ECB · GCM',
    source: [8, 'Block Ciphers and Cryptanalysis', '4–16, 21–24'], scenario: 'tls', layer: 6, demo: 'blocks',
    objective: b('לזהות איך מצב פעולה ו־nonce משפיעים על סודיות ושלמות.', 'Recognize how mode and nonce choice affect confidentiality and integrity.'),
    intro: b('AES מעבד בלוק של 128 ביט. מצב הפעולה מסביר איך משתמשים בו להצפנת הודעה שלמה ומה נדרש כדי לאמת את התוצאה.', 'AES operates on 128-bit blocks. A mode specifies how it is used for full messages and what it takes to authenticate the result.'),
    facts: [
      fact(b('ECB ודפוסים', 'ECB and patterns'), b('תחת אותו מפתח, בלוקים זהים מפיקים בלוקים מוצפנים זהים ב־ECB. מבנה הטקסט עלול להישאר גלוי.', 'Under one key, equal plaintext blocks produce equal ciphertext blocks in ECB. Message structure can remain visible.')),
      fact(b('CBC ו־CTR', 'CBC and CTR'), b('CBC קושר כל בלוק לקודמו בעזרת IV מתאים. CTR בונה זרם ממונה. מצבים אלו דורשים מנגנון אימות מתאים בנפרד.', 'CBC chains each block to the previous one using a suitable IV. CTR produces a stream from a counter. These modes require separate authentication.')),
      fact(b('GCM ואימות', 'GCM and authentication'), b('GCM מוסיף תג אימות להצפנה. שימוש חוזר באותו nonce תחת אותו מפתח פוגע בהבטחות האבטחה של המצב.', 'GCM adds an authentication tag. Reusing a nonce under the same key undermines the mode’s security guarantees.')),
    ],
    quiz: question(b('מה חשוב כאשר מצפינים שוב עם אותו מפתח AES-GCM?', 'What matters when encrypting again with the same AES-GCM key?'), 1, [
      choice(b('להשתמש תמיד באותו nonce', 'Always use the same nonce'), b('חזרה על nonce תחת אותו מפתח פוגעת בסודיות ובאימות.', 'Nonce reuse under one key undermines confidentiality and authenticity.')),
      choice(b('להשתמש ב־nonce שלא הופעל עם המפתח הזה', 'Use a nonce that has never been used with this key'), b('ייחודיות לכל מפתח היא חלק מחוזה השימוש ב־GCM.', 'Per-key uniqueness is part of the GCM security contract.')),
      choice(b('להסיר את תג האימות כדי לחסוך מקום', 'Drop the authentication tag to save space'), b('תג האימות מאפשר לדחות מטען שעבר שינוי.', 'The tag is what allows the receiver to reject modified data.')),
    ]),
  },
  {
    id: 'zkp', title: b('הוכחות באפס ידיעה', 'Zero-knowledge proofs'), term: 'ZKP · Schnorr',
    source: [9, 'Zero Knowledge Proofs', '5–19'], scenario: 'e2ee', layer: 7, demo: 'proof',
    objective: b('להסביר איך מאמת בודק טענה על סוד בלי לקבל את הסוד עצמו.', 'Explain how a verifier can check a claim about a secret without receiving the secret.'),
    intro: b('מוכיח רוצה להראות שהוא מכיר עדות לטענה, למשל סוד שקשור לערך פומבי. המאמת מקבל ראיה מספקת לנכונות הטענה בלי ללמוד על העדות מעבר למה שהטענה מגלה.', 'A prover wants to show knowledge of a witness, such as a secret related to a public value. The verifier receives evidence for the claim and learns nothing about the witness beyond what the claim reveals.'),
    facts: [
      fact(b('שלמות', 'Completeness'), b('מוכיח ישר עם עדות תקפה יכול לשכנע מאמת שפועל לפי הפרוטוקול.', 'An honest prover with a valid witness can convince the verifier.')),
      fact(b('תקפות', 'Soundness'), b('למוכיח שמנסה להוכיח טענה שקרית יש סיכוי זניח להצליח בתנאים המוגדרים.', 'Under the stated conditions, a prover attempting to establish a false statement has only a negligible chance of success.')),
      fact(b('אפס ידיעה', 'Zero knowledge'), b('הפרוטוקול מגביל את מה שאפשר ללמוד על העדות. בדגמים אינטראקטיביים, סדר ההתחייבות, האתגר והמענה הוא חלק מהרעיון.', 'The protocol limits what can be learned about the witness. In interactive designs, the commitment–challenge–response ordering is central.')),
    ],
    quiz: question(b('למה המאמת בוחר את האתגר אחרי ההתחייבות?', 'Why does the verifier choose the challenge after the commitment?'), 0, [
      choice(b('כדי להגביל הכנה מראש של תשובה לאתגר ידוע', 'To prevent preparing an answer to a known challenge'), b('ההתחייבות קובעת את המצב לפני שהמוכיח יודע למה יצטרך להשיב.', 'The commitment fixes the state before the prover knows what they will have to answer.')),
      choice(b('כדי לקבל עותק מהסוד', 'To receive a copy of the secret'), b('המענה מאפשר בדיקה של הטענה תוך הגנה על העדות.', 'The response supports verification of the claim while protecting the witness.')),
    ]),
  },
  {
    id: 'quantum', title: b('קוונטום, AI ופוסט־קוונטום', 'Quantum, AI and post-quantum security'), term: 'PQC · Crypto agility',
    source: [10, 'Quantum AI and Post Quantum Security', '4–17, 21–23'], scenario: 'tls', layer: 5, demo: 'migration',
    objective: b('לתעדף מעבר למנגנונים פוסט־קוונטיים לפי אורך חיי המידע והתלות בתשתית.', 'Prioritize post-quantum migration by data lifetime and infrastructure dependencies.'),
    intro: b('אפשר לשמור תעבורה מוצפנת היום בתקווה לפענח אותה בעתיד. נתונים שחייבים להישאר חסויים שנים דורשים תכנון לפני שמופיעים מחשבים קוונטיים רלוונטיים.', 'Encrypted traffic can be collected now for possible future decryption. Data that must stay secret for years needs planning ahead of relevant quantum capability.'),
    facts: [
      fact(b('סוגי חשיפה', 'Exposure by primitive'), b('אלגוריתם Shor מאיים על מנגנונים דוגמת RSA ו־ECDH במחשב קוונטי גדול מספיק. השפעת Grover על חיפוש מפתחות סימטריים שונה.', 'Shor’s algorithm threatens RSA and ECDH on a sufficiently capable quantum computer. Grover’s effect on symmetric key search is different.')),
      fact(b('מלאי והגירה', 'Inventory and migration'), b('ממפים נכסים, פרוטוקולים, תעודות ומפתחות. מתעדפים לפי חיי הסוד, זמן ההגירה והתלות בספקים, ומודדים תאימות לפני פריסה.', 'Inventory assets, protocols, certificates and keys. Prioritize by secrecy lifetime, migration lead time and vendor dependencies, and measure interoperability before deployment.')),
      fact(b('כלי AI', 'AI tools'), b('AI יכול לסייע במיפוי תלות או בקריאת תיעוד. אישור תכנון קריפטוגרפי נשען על מקורות, בדיקות וסקירת מומחים.', 'AI can assist with dependency inventory or documentation review. Approval of a cryptographic design depends on sources, testing and expert review.')),
    ],
    quiz: question(b('איזה נכס ראוי לתעדוף מוקדם במיפוי PQC?', 'Which asset should be considered early in a PQC inventory?'), 1, [
      choice(b('קטלוג מוצרים פומבי ומתעדכן', 'A public, frequently updated product catalog'), b('לקטלוג פומבי יש דרישות שלמות אפשריות, אבל חיי סודיות אינם השיקול המרכזי בו.', 'A public catalog can have integrity requirements, but secrecy lifetime is not its main concern.')),
      choice(b('ארכיון רפואי שדרושות לו עשרות שנות סודיות', 'A medical archive requiring decades of confidentiality'), b('משך הסודיות ומשך המעבר מגדילים את הדחיפות גם לפני שקיימת יכולת פענוח קוונטית מעשית.', 'Secrecy lifetime and migration lead time create urgency before practical quantum decryption exists.')),
    ]),
  },
  {
    id: 'cloud', title: b('ענן והצפנה הומומורפית', 'Cloud and homomorphic encryption'), term: 'KMS · HE',
    source: [11, 'Cloud and Homomorphic Encryption', '4–12, 16–22'], scenario: 'e2ee', layer: 7, demo: 'compute',
    objective: b('למפות מפתחות וגבולות אמון באחסון ובעיבוד בענן.', 'Map keys and trust boundaries for cloud storage and processing.'),
    intro: b('אותם נתונים עוברים בין מנוחה, תנועה ועיבוד. בכל שלב צריך לברר מי מחזיק במפתח ובאילו תנאים הוא יכול לפענח.', 'The same data moves through storage, transit and processing. For each state, identify who holds a key and under what conditions they can decrypt.'),
    facts: [
      fact(b('הצפנת מעטפת', 'Envelope encryption'), b('מפתח נתונים מצפין את התוכן. מפתח עטיפה המנוהל ב־KMS מגן על מפתח הנתונים, ואפשר להגביל ולהתחקות אחר השימוש בו.', 'A data key encrypts content. A wrapping key managed in a KMS protects the data key, and access can be constrained and audited.')),
      fact(b('גבול ההרשאה', 'Authorization boundary'), b('בדקו מי יכול לבקש פענוח מ־KMS, אילו יומנים נשמרים והאם גיבויים נשארים ניתנים לשחזור אחרי החלפת מפתח.', 'Check who can request KMS decryption, what is logged and whether backups remain recoverable after key rotation.')),
      fact(b('חישוב על מידע מוצפן', 'Computation on ciphertext'), b('הצפנה הומומורפית מאפשרת חישובים נתמכים על נתונים מוצפנים. בעל המפתח מפענח את התוצאה. עלות החישוב והפעולות הזמינות תלויות בתכנית.', 'Homomorphic encryption supports certain computations over ciphertext. The key holder decrypts the result. Cost and supported operations depend on the scheme.')),
    ],
    quiz: question(b('החישוב דורש סודיות מול שרת הענן ותומך בסכימה הומומורפית. מי מפענח את התוצאה?', 'A cloud sum must keep inputs private and supports homomorphic addition. Who decrypts the result?'), 0, [
      choice(b('הצד המורשה שמחזיק במפתח הפענוח', 'The authorized holder of the decryption key'), b('הענן מעבד קלט מוצפן ומחזיר תוצאה מוצפנת.', 'The cloud processes ciphertext and returns a ciphertext result.')),
      choice(b('שרת הענן מפענח תחילה את כל הקלטים', 'The cloud server decrypts the inputs first'), b('חשיפת הקלטים לשרת מפרה את גבול האמון בדוגמה.', 'Giving the server the inputs in plaintext crosses the stated trust boundary.')),
    ]),
  },
];

export const recaps = [
  {
    id: 'channel-review',
    title: b('חזרה: מה הופך ערוץ למאובטח?', 'Review: What makes a channel secure?'),
    objective: b('רעננו את ההבדל בין הצפנה, אימות זהות ושלמות.', 'Review confidentiality, authentication and integrity.'),
    links: ['foundations', 'channels', 'trust'], lab: 'composition',
  },
  {
    id: 'key-review',
    title: b('חזרה: איך שומרים על מפתחות?', 'Review: How do systems protect keys?'),
    objective: b('עקבו אחרי מפתח מיצירה ועד החלפה ושחזור.', 'Trace a key from generation through rotation and recovery.'),
    links: ['policy', 'public-key', 'cloud'], lab: 'keylife',
  },
];
