import { bilingual as b } from './network.mjs';

const choice = (label, feedback) => ({ label, feedback });
export const question = (prompt, correct, options) => ({ prompt, correct, options });

export const lessons = [
  {
    id: 'foundations', title: b('יסודות הקריפטוגרפיה', 'Cryptographic foundations'), term: 'Security properties',
    source: [1, 'Introduction to Cryptography', '9–17, 20–23'], scenario: 'tls', layer: 6, demo: 'aes',
    objective: b('להתאים מנגנון קריפטוגרפי לתכונת האבטחה שאנחנו צריכים.', 'Match a cryptographic mechanism to the property the system needs.'),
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
    quiz: question(b('האם SHA-256 פומבי שנשלח יחד עם הודעת API מאמת את השולח?', 'Does a public SHA-256 digest sent with an API message authenticate the sender?'), 1, [
      choice(b('כן, כי קשה למצוא התנגשות', 'Yes, because collisions are hard to find'), b('מי שמשנה את ההודעה יכול ליצור גיבוב חדש לטקסט החדש.', 'Someone who changes the message can compute a new digest for the new text.')),
      choice(b('כדי לאמת מקור נשתמש ב־HMAC או בחתימה מתאימה', 'Use HMAC or an appropriate signature for origin authentication'), b('אימות המקור תלוי במפתח שממנו נגזר תג האימות או נוצרה החתימה.', 'Origin authentication depends on the key used to create the tag or signature.')),
    ]),
  },
  {
    id: 'public-key', title: b('קריפטוגרפיה במפתח פומבי', 'Public-key cryptography'), term: 'DH · RSA · ECC',
    source: [7, 'Public Key Cryptography', '6–19, 21–23'], scenario: 'tls', layer: 5, demo: 'exchange',
    objective: b('להבדיל בין הסכמה על מפתח לבין אימות הצד השני.', 'Distinguish key agreement from authentication of the other party.'),
    quiz: question(b('מה חסר להסכמת Diffie–Hellman פומבית כדי לוודא שזה הצד המבוקש?', 'What is needed to ensure a public Diffie–Hellman exchange is with the intended peer?'), 0, [
      choice(b('אימות הערכים או התמליל מול זהות מאומתת', 'Authenticate the values or transcript against a verified identity'), b('כך מקשרים את הסוד שנגזר לשותף הנכון בשיחה.', 'This binds the derived secret to the intended peer.')),
      choice(b('שידור הסוד המשותף לבדיקה', 'Transmit the shared secret for checking'), b('כל צד גוזר את הסוד מקומית. שידורו חושף את החומר הסודי.', 'Each party derives the secret locally. Sending it exposes secret material.')),
    ]),
  },
  {
    id: 'blocks', title: b('צופני בלוקים ומצבי פעולה', 'Block ciphers and modes of operation'), term: 'AES · ECB · GCM',
    source: [8, 'Block Ciphers and Cryptanalysis', '4–16, 21–24'], scenario: 'tls', layer: 6, demo: 'blocks',
    objective: b('לזהות איך מצב פעולה ו־nonce משפיעים על סודיות ושלמות.', 'Recognize how mode and nonce choice affect confidentiality and integrity.'),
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
    quiz: question(b('למה המאמת בוחר את האתגר אחרי ההתחייבות?', 'Why does the verifier choose the challenge after the commitment?'), 0, [
      choice(b('כדי להגביל הכנה מראש של תשובה לאתגר ידוע', 'To prevent preparing an answer to a known challenge'), b('ההתחייבות קובעת את המצב לפני שהמוכיח יודע למה יצטרך להשיב.', 'The commitment fixes the state before the prover knows what they will have to answer.')),
      choice(b('כדי לקבל עותק מהסוד', 'To receive a copy of the secret'), b('המענה מאפשר בדיקה של הטענה תוך הגנה על העדות.', 'The response supports verification of the claim while protecting the witness.')),
    ]),
  },
  {
    id: 'quantum', title: b('קוונטום, AI ופוסט־קוונטום', 'Quantum, AI and post-quantum security'), term: 'PQC · Crypto agility',
    source: [10, 'Quantum AI and Post Quantum Security', '4–17, 21–23'], scenario: 'tls', layer: 5, demo: 'migration',
    objective: b('לתעדף מעבר למנגנונים פוסט־קוונטיים לפי אורך חיי המידע והתלות בתשתית.', 'Prioritize post-quantum migration by data lifetime and infrastructure dependencies.'),
    quiz: question(b('איזה נכס ראוי לתעדוף מוקדם במיפוי PQC?', 'Which asset should be considered early in a PQC inventory?'), 1, [
      choice(b('קטלוג מוצרים פומבי ומתעדכן', 'A public, frequently updated product catalog'), b('לקטלוג פומבי יש דרישות שלמות אפשריות, אבל חיי סודיות אינם השיקול המרכזי בו.', 'A public catalog can have integrity requirements, but secrecy lifetime is not its main concern.')),
      choice(b('ארכיון רפואי שדרושות לו עשרות שנות סודיות', 'A medical archive requiring decades of confidentiality'), b('משך הסודיות ומשך המעבר מגדילים את הדחיפות גם לפני שקיימת יכולת פענוח קוונטית מעשית.', 'Secrecy lifetime and migration lead time create urgency before practical quantum decryption exists.')),
    ]),
  },
  {
    id: 'cloud', title: b('ענן והצפנה הומומורפית', 'Cloud and homomorphic encryption'), term: 'KMS · HE',
    source: [11, 'Cloud and Homomorphic Encryption', '4–12, 16–22'], scenario: 'e2ee', layer: 7, demo: 'compute',
    objective: b('למפות מפתחות וגבולות אמון באחסון ובעיבוד בענן.', 'Map keys and trust boundaries for cloud storage and processing.'),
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
