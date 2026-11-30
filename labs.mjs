import { bilingual as b } from './network.mjs';
import { question } from './course.mjs';

const c = (he, en, heFeedback, enFeedback) => ({ label: b(he, en), feedback: b(heFeedback, enFeedback) });
const q = (he, en, correct, options) => question(b(he, en), correct, options);

export const labs = [
  {
    id: 'architecture', title: b('ארכיטקטורה קריפטוגרפית', 'Cryptographic architecture'), lessons: ['foundations', 'cloud'],
    context: b('בחרו מנגנוני הגנה למערכת אוניברסיטאית שמנהלת רשומות, תשלומים ומפתחות.', 'Choose protections for a university system that handles records, payments and keys.'),
    questions: [
      q('עותק של מסד הנתונים דלף. העותק כולל נתונים מוצפנים, והתוקף לא השיג הרשאה ל־KMS. איזה תכנון מסייע?', 'A database snapshot leaked. It contains ciphertext, and the attacker lacks KMS access. Which design helps?', 1, [
        c('מפתח פענוח בקובץ הגיבוי', 'A decryption key in the backup', 'המפתח עלול להיחשף יחד עם העותק.', 'The key could be exposed with the copy.'),
        c('מפתח נתונים עטוף באמצעות KMS נפרד', 'A data key wrapped by a separate KMS', 'נדרשת הרשאה לשירות המפתחות כדי לקבל גישה לתוכן.', 'Access to the key service is needed to recover the content.'),
      ]),
      q('סכום התשלום השתנה לפני הטיפול בבקשה. שער התשלומים צריך לאמת את גוף ההודעה. מה מתאים?', 'A payment amount changed before processing. The gateway must authenticate the message body. What fits?', 0, [
        c('תג HMAC מעל השדות הרלוונטיים', 'An HMAC tag covering the relevant fields', 'שינוי בשדה המכוסה יגרום לאימות להיכשל ללא תג תקף שנוצר עם המפתח.', 'A change in a covered field fails verification without a valid tag made with the key.'),
        c('גיבוב פומבי בצד גוף ההודעה', 'A public hash alongside the body', 'מי שיכול לשנות את הגוף יכול לחשב גיבוב חדש.', 'A party that can change the body can compute a new digest.'),
      ]),
      q('מאגר הקוד הפך לקריא. איזו בחירה מצמצמת את הסיכוי לחשיפת מפתחות?', 'The code repository becomes readable. Which choice limits key exposure?', 1, [
        c('לשמור מפתחות כקבועים בקוד', 'Store keys as constants in code', 'החשיפה של המאגר תחשוף ישירות את הקבועים.', 'Repository disclosure would expose the constants directly.'),
        c('להעניק ליישום גישה לשירות מפתחות לפי זהותו בזמן ריצה', 'Grant the running application scoped access to a key service', 'הגישה למפתחות תלויה בהרשאת זמן ריצה נפרדת ממאגר הקוד.', 'Key access depends on runtime authorization separate from the code repository.'),
      ]),
    ],
  },
  {
    id: 'symmetric', title: b('הגדרת הצפנה סימטרית', 'Symmetric encryption configuration'), lessons: ['hybrid', 'blocks'],
    context: b('הקימו פרופיל לארכיון מוצפן שהמערכת צריכה לשחזר גם לאחר החלפת מפתח.', 'Configure an encrypted archive that must remain recoverable after key rotation.'),
    questions: [
      q('אותה רשומה נשלחת שוב להצפנה עם אותו מפתח. מה נדרש מ־AES-GCM?', 'The same record is encrypted again with the same key. What does AES-GCM require?', 0, [
        c('nonce שלא שימש עם המפתח הזה', 'A nonce unused with this key', 'כך מקיימים את דרישת הייחודיות של המצב.', 'This satisfies the mode’s per-key uniqueness requirement.'),
        c('nonce קבוע לכל רשומה זהה', 'A fixed nonce for each identical record', 'שימוש חוזר עם המפתח מפר את כללי GCM.', 'Reuse with the key violates GCM’s requirements.'),
      ]),
      q('כמה בתים במטען השתנו לפני השחזור. מה יעלה את השינוי?', 'Some ciphertext bytes changed before recovery. What detects it?', 1, [
        c('פענוח והתעלמות מהתג', 'Decrypt and ignore the tag', 'השחזור זקוק לבדיקה שמכסה את הבתים שהשתנו.', 'Recovery needs a check that covers the modified bytes.'),
        c('אימות תג GCM לפני שמוסרים את הפלט ליישום', 'Verify the GCM tag before releasing output to the application', 'המטען המשונה יידחה לפני העיבוד.', 'The altered ciphertext is rejected before processing.'),
      ]),
      q('הדליפה חשפה את מערכת הקבצים של שרת היישום. מה מגן על מפתח הנתונים בארכיון?', 'A leak exposed the application filesystem. What protects an archived data key?', 0, [
        c('שמירת המפתח העטוף בלבד באחסון', 'Keep only the wrapped data key in storage', 'לשחזור נדרשת גם הרשאה ל־KMS.', 'Recovery also requires KMS authorization.'),
        c('מטמון מקומי קבוע של המפתח הגלוי', 'A permanent local cache of the plaintext key', 'דליפת מערכת הקבצים כוללת את המפתח.', 'The filesystem leak includes the key.'),
      ]),
    ],
  },
  {
    id: 'hashmac', title: b('גיבוב, MAC וסיסמאות', 'Hashes, MACs and password storage'), lessons: ['hash'],
    context: b('בחרו בדיקה מתאימה להורדת קובץ, הודעת API ומאגר סיסמאות.', 'Choose controls for a file download, an API message and password storage.'),
    questions: [
      q('מאגר שמות המשתמש ומאמתֵי הסיסמאות נגנב. מה מקשה על ניחושים לא מקוונים?', 'A database of usernames and password verifiers is stolen. What raises the cost of offline guessing?', 1, [
        c('SHA-256 מהיר מעל כל סיסמה', 'Fast SHA-256 over each password', 'אפשר לבדוק כמות גדולה של ניחושים במהירות.', 'Many guesses can be tested quickly.'),
        c('מנגנון ייעודי לסיסמאות עם salt ייחודי ופרופיל עלות', 'A password hashing scheme with unique salts and a cost profile', 'ה־salt מגביל שיתוף עבודה בין משתמשים והעלות מאטה כל ניחוש.', 'Salts limit reuse of work across users and the cost slows each guess.'),
      ]),
      q('תוקף יכול לשנות JSON ולחשב גיבובים פומביים, אך אינו יודע את המפתח המשותף. מה יעזור?', 'An attacker can tamper with JSON and compute public hashes but lacks the shared key. What helps?', 0, [
        c('לאמת HMAC על ייצוג ההודעה המוסכם', 'Verify HMAC over the agreed message representation', 'יצירת תג תקף לנוסח שהשתנה תלויה במפתח.', 'Producing a valid tag over the modified representation requires the key.'),
        c('לשלוח את השדות עם SHA-256 פומבי', 'Send the fields with a public SHA-256 digest', 'אפשר להחליף את השדות ואת הגיבוב יחד.', 'The fields and digest can be replaced together.'),
      ]),
      q('ערך SHA-256 מופיע בערוץ פומבי אמין. איך אפשר להשתמש בו?', 'A reliable public channel publishes a SHA-256 digest. How can it be used?', 1, [
        c('לפענח באמצעותו את תוכן הקובץ', 'Use it to decrypt the file', 'ערך הגיבוב אינו מפתח פענוח.', 'The digest is not a decryption key.'),
        c('לחשב גיבוב של העותק שהורד ולהשוות', 'Hash the download and compare', 'ההשוואה בודקת שהקובץ תואם לערך הייחוס האמין.', 'The comparison checks the download against the trusted reference.'),
      ]),
    ],
  },
  {
    id: 'publickey', title: b('מפתח פומבי וחתימה דיגיטלית', 'Public-key cryptography and signatures'), lessons: ['public-key', 'trust'],
    context: b('העבירו מסמך חתום ומוצפן בין ארגונים, תוך בדיקה של מפתחות השולח והמקבל.', 'Send a signed, encrypted document between organizations and verify both parties’ keys.'),
    questions: [
      q('החליפו את המפתח הפומבי של הנמען בדרך. מה צריך היה לבדוק לפני ההצפנה?', 'The recipient’s public key was swapped in transit. What should be checked before encryption?', 0, [
        c('הזיקה בין המפתח לזהות הנמען', 'The binding between the key and recipient identity', 'תעודה תקפה בהקשר הנדרש, או אימות אמין אחר, מקשרים את המפתח לנמען.', 'An appropriately validated certificate or other trusted check binds the key to the recipient.'),
        c('אורך המפתח בלבד', 'Only the length of the key', 'אפשר להחליף מפתח במפתח אחר באותו אורך.', 'A substitute key can have the same length.'),
      ]),
      q('מישהו שינה את המסמך אחרי החתימה. איזו בדיקה נדרשת?', 'Someone changed the document after signing. Which check is needed?', 1, [
        c('לבדוק שקיים קובץ חתימה', 'Check that a signature file exists', 'קיום קובץ חתימה אינו מעיד שהוא מתאים למסמך.', 'The presence of a signature file says nothing about whether it matches.'),
        c('לאמת את החתימה מול הבתים שהתקבלו', 'Verify the signature against the received bytes', 'החתימה המקורית תיכשל מול התוכן שהשתנה.', 'The original signature fails against the altered content.'),
      ]),
      q('מתברר שמפתח החתימה הפרטי נגנב. איזה צעד מתאים?', 'The private signing key has been stolen. Which response fits?', 0, [
        c('לבטל ולהחליף את המפתח לפי המדיניות ולהעריך את ההשפעה על חתימות', 'Revoke and replace the key under policy, and assess affected signatures', 'מי שהשיג את המפתח יכול להפיק חתימות שקשה להבדיל ביניהן לחתימות לגיטימיות.', 'Someone holding the stolen key can produce signatures that are hard to distinguish from legitimate ones.'),
        c('להמשיך לחתום כל עוד אימות החתימה מתבצע', 'Keep signing while signature verification works', 'אימות מתמטי תקין אינו מבחין בין שני מחזיקים באותו מפתח.', 'Mathematical verification cannot distinguish two holders of the same key.'),
      ]),
    ],
  },
  {
    id: 'pki', title: b('תעודות, PKI ואמון ב־TLS', 'Certificates, PKI and TLS trust'), lessons: ['trust', 'channels'],
    context: b('עברו על תקלות בתעודת שרת ובבניית שרשרת אמון מנקודת המבט של דפדפן.', 'Diagnose certificate and trust-chain failures from a browser’s perspective.'),
    questions: [
      q('שם האתר מתאים, אבל התעודה פגה אתמול. מה לעשות?', 'The hostname matches, but the certificate expired yesterday. What should happen?', 1, [
        c('לאשר כי שם האתר מתאים', 'Accept because the hostname matches', 'בדיקת שם היא רק אחד מתנאי האימות.', 'A matching hostname is only one validation condition.'),
        c('לדחות ולהתקין תעודה בתוקף', 'Reject it and install a valid certificate', 'אימות בודק את חלון התוקף של התעודה.', 'Validation checks the certificate’s validity window.'),
      ]),
      q('ה־CA אמין והתעודה בתוקף, אבל היא שייכת לשם דומיין אחר. מה קובע?', 'The CA is trusted and the certificate is current, but it names another domain. What matters?', 0, [
        c('נדרש שם שתואם לשירות המבוקש', 'The certificate must match the requested service name', 'החתימה אינה מרחיבה את התעודה לשמות נוספים.', 'The signature does not extend the certificate to unrelated names.'),
        c('אפשר לסמוך על כל תעודה מאותו CA', 'Any certificate from this CA is acceptable', 'כך מאמתים את המנפיק בלי לאמת את זהות השירות המבוקש.', 'This checks the issuer without verifying the intended service identity.'),
      ]),
      q('לקוח חדש מחזיק בשורש האמון, אבל חסרה לו תעודת הביניים ואין דרך אחרת להשיג אותה. מה יעזור?', 'A fresh client has the trust anchor but lacks the intermediate with no alternate way to fetch it. What helps?', 1, [
        c('לשלוח שוב רק את תעודת השרת', 'Send only the leaf certificate again', 'עדיין חסרה החוליה הדרושה כדי לבנות את השרשרת.', 'The link needed to build a chain is still missing.'),
        c('להגיש מהשרת את תעודת הביניים הדרושה', 'Serve the required intermediate certificate', 'הלקוח יכול לבנות נתיב לעוגן האמון שהוגדר אצלו.', 'The client can build a path to its configured trust anchor.'),
      ]),
    ],
  },
  {
    id: 'keylife', title: b('מחזור חיי מפתחות', 'Key lifecycle management'), lessons: ['policy', 'cloud'],
    context: b('תכננו תגובה לדליפה, לעזיבת מנהל מערכת ולשחזור גיבויים ישנים.', 'Plan for key disclosure, administrator departures and recovery of old backups.'),
    questions: [
      q('מפתח נתונים גלוי מופיע ביומן. איך מטפלים בחשיפה?', 'A plaintext data key appears in an application log. How should you respond?', 0, [
        c('להגביל חשיפה, להחליף את המפתח ולבדוק אילו נתונים הושפעו', 'Contain the exposure, rotate the key and assess affected data', 'יש לטפל ביומן, בגישה למפתח ובכל נתון שעוד מוגן באמצעותו.', 'Address the log, key access and any data still protected by that key.'),
        c('למחוק רק את שורת היומן ולהמשיך עם אותו מפתח', 'Delete only the log entry and keep the key', 'ייתכן שכבר נוצרו עותקים של היומן או המפתח.', 'Copies of the log or key may already exist.'),
      ]),
      q('מנהל המפתחות עוזב את הארגון. איך שוללים גישה באופן שאפשר לבדוק?', 'The key administrator leaves the organization. How do you revoke access verifiably?', 1, [
        c('לשנות את השם של קבוצת המנהלים', 'Rename the administrator group', 'שינוי שם אינו מסיר חברות, אסימונים או הרשאות ישירות.', 'Renaming does not remove membership, tokens or direct grants.'),
        c('לבטל זהות והרשאות, לתעד ולבדוק שימושים קודמים', 'Revoke the identity and grants, and audit previous access', 'ההרשאות מוסרות ואפשר לבדוק אם נדרשת גם החלפת מפתחות.', 'Access is removed and audit evidence can guide further rotation.'),
      ]),
      q('צריך לשחזר גיבוי ישן אחרי כמה החלפות מפתח. איזו יכולת נדרשת?', 'You must restore an old backup after several rotations. What capability is needed?', 0, [
        c('זיהוי גרסת המפתח ושחזור מבוקר לפי מדיניות', 'Version identification and policy-controlled recovery', 'הגיבוי צריך להצביע לגרסה המתאימה, ושימוש בה דורש הרשאה.', 'The backup must identify the correct version, with authorization to use it.'),
        c('להשתמש תמיד בגרסה האחרונה בלבד', 'Always use only the latest key version', 'גרסה חדשה אינה בהכרח יכולה לפענח גיבוי שהוצפן בגרסה ישנה.', 'A new version cannot necessarily decrypt a backup made with an old one.'),
      ]),
    ],
  },
  {
    id: 'composition', title: b('שילוב מנגנונים בפרוטוקול', 'Secure protocol composition'), lessons: ['foundations', 'channels', 'trust'],
    context: b('הגנו על הודעת אישור כך ששינוי, שליחה חוזרת והתחזות יטופלו בנפרד.', 'Protect an approval message against tampering, replay and impersonation.'),
    questions: [
      q('התקבלה שוב הודעת אישור ישנה עם תג תקף. איזה מידע מסייע לדחות אותה?', 'An old approval with a valid tag is received again. What helps reject it?', 1, [
        c('תג ארוך יותר בלבד', 'A longer tag alone', 'התג המקורי עדיין תקף עבור אותה הודעה.', 'The original tag is still valid for the same message.'),
        c('מספר רצף מאומת ומצב שקולט הודעות כפולות', 'An authenticated sequence number and replay state', 'מספר שכבר התקבל מאפשר לזהות ולדחות שימוש חוזר.', 'A previously received sequence number identifies a replay.'),
      ]),
      q('שינו ביטים במטען מוצפן. איך נמנע עיבוד של המטען המשונה?', 'Bits in the ciphertext are flipped. How do you prevent altered data from reaching the application?', 0, [
        c('לאמת את תג ה־AEAD לפני עיבוד', 'Verify the AEAD tag before processing', 'הבדיקה גורמת לדחיית המטען שאינו תואם לתג.', 'Verification rejects ciphertext that does not match the tag.'),
        c('להוסיף דחיסה לפני ההצפנה', 'Compress before encrypting', 'דחיסה אינה בדיקת שלמות מבוססת מפתח.', 'Compression is not a keyed integrity check.'),
      ]),
      q('גורם אחר מציג מפתח חלופי ומציע להקים חיבור מוצפן. מה חסר?', 'A different party presents a substitute key and offers to establish encryption. What is missing?', 1, [
        c('מדידת מהירות ההצפנה', 'Measurement of encryption speed', 'מהירות אינה ראיה לזהות הצד השני.', 'Speed does not establish the peer identity.'),
        c('אימות הזיקה בין המפתח לזהות השרת', 'Verification that the key belongs to the intended server', 'החיבור צריך לקשור את חילופי המפתחות לזהות שהלקוח מצפה לה.', 'Key establishment must be bound to the expected server identity.'),
      ]),
    ],
  },
  {
    id: 'pqc', title: b('הגירה פוסט־קוונטית', 'Post-quantum migration'), lessons: ['quantum', 'policy'],
    context: b('תעדפו ארכיון ארוך־חיים ותכננו תאימות תוך מעבר הדרגתי למנגנונים חדשים.', 'Prioritize a long-lived archive and plan interoperability as new mechanisms roll out.'),
    questions: [
      q('את תעבורת הארכיון אפשר להקליט היום, והחומר צריך להישאר חסוי 20 שנה. מה נכון לעשות כעת?', 'Archive traffic can be recorded now and secrecy must last 20 years. What should happen now?', 0, [
        c('למפות את ערוצי הקמת המפתחות ולתעדף את הגירתם', 'Inventory key-establishment channels and prioritize their migration', 'חשיפה עתידית של תעבורה שנאספה עכשיו הופכת את משך חיי הסוד לשיקול מיידי.', 'Future exposure of collected traffic makes the secrecy lifetime relevant today.'),
        c('להמתין להדגמה של מחשב קוונטי מתאים', 'Wait until a capable quantum computer is demonstrated', 'תעבורה שנקלטה קודם תמשיך להיות זמינה לתוקף.', 'An attacker can still retain traffic recorded before the demonstration.'),
      ]),
      q('לקוח VPN ותיק אינו תומך במנגנון החדש ועדיין חייב לפעול. מה מתאים?', 'A legacy VPN client cannot negotiate the new mechanism but must remain operational. What fits?', 1, [
        c('להשבית מיד את כל הלקוחות הוותיקים', 'Immediately disable all legacy clients', 'הבחירה מפרה את דרישת הזמינות בתרגיל.', 'That violates the exercise’s availability requirement.'),
        c('לתכנן חריג מוגבל בזמן ולבדוק מסלול שדרוג', 'Use a time-bounded exception and test an upgrade path', 'כך אפשר למדוד תאימות, להגביל חשיפה ולעקוב אחרי סיום החריג.', 'This allows compatibility testing, limited exposure and tracked exception expiry.'),
      ]),
      q('שינוי בפרוטוקול מגדיל הודעות ושובר רכיב ספק. מה יאפשר מעבר נשלט?', 'The new protocol increases message size and breaks a vendor component. What supports a controlled migration?', 0, [
        c('בדיקות תאימות, פריסה מדורגת ותכנית חזרה', 'Interoperability tests, staged rollout and a rollback plan', 'אפשר לבודד את הרכיב ולמדוד את ההשפעה לפני המשך הפריסה.', 'The component can be isolated and impact measured before widening rollout.'),
        c('להפעיל בבת אחת בכל הסביבות', 'Enable it across all environments at once', 'ההשפעה מתרחבת לפני שאפשר לאמת תאימות.', 'Impact expands before compatibility can be established.'),
      ]),
    ],
  },
];
