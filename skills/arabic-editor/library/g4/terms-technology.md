# Technology, product, data and telecom terms

Verified: 2026-12-13

Read when copy names a technology, an app feature, a data right, a
consent line, a telecom plan or an AI claim. Technology Arabic fails
in two ways: a fresh coinage nobody uses, and an English word dropped
into Arabic letters where a settled term exists. This file gives the
sourced words and the method to choose between them. It describes
practice; the client's adviser confirms the privacy and telecom lines,
and the agency claims no compliance.

## Map

- Where a tech word may come from, line 20; The government's terms (read
  today), 36; Data, consent and privacy words, 53; Telecom and platform words,
  85; Counts inside strings, 99; Choosing: Arabic term, borrowed term or mixed
  form, 111.

## Where a tech word may come from

1. The client's sheet and the product's own interface strings.
2. The UAE government's terminology page: cloud, machine learning,
   API, AI, augmented reality, big data and blockchain, each defined
   in Arabic [S5916].
3. The text of the federal data law for data and consent words
   [S5912].
4. A dictionary or a platform glossary (tools file).

Trap: copying a government definition as if it were error-free. The
terminology page, read today, writes `اللوغاريتمات` where the sense
is algorithms [S5916]. `لوغاريتم` means logarithm; the word for an
algorithm is `خوارزمية`. A senior editor corrects it in the client's
copy and does not lift the page's sentence.

## The government's terms (read today)

| English | Arabic on the page | Note |
| --- | --- | --- |
| cloud computing | `الحوسبة السحابية` | settled |
| machine learning | `تعلم الآلة` | settled |
| API | `واجهة برمجة التطبيقات` | spell out once, then API |
| artificial intelligence | `الذكاء الاصطناعي` | settled |
| augmented reality | `الواقع المُعزز` | settled; the page marks the vowel |
| big data | `البيانات الضخمة` | settled |
| blockchain | `بلوك تشين` and `سلسلة الكتل` | the page uses both |
| 3D printing | `الطباعة ثلاثية الأبعاد` | settled |

Source: [S5916]. When a page uses two forms (blockchain), pick the one
the client's product uses and put the other in the term base as an
accepted variant.

## Data, consent and privacy words

From the federal personal data law, in its own Arabic [S5912]:

- `البيانات الشخصية` (personal data); `صاحب البيانات` (data subject:
  the natural person the data is about).
- `المتحكم` (controller) decides purpose and means; `المعالج`
  (processor) processes on the controller's behalf and instructions.
- `الموافقة` (consent): the data subject's permission, specific,
  clear and unambiguous, by a statement or a clear affirmative act.
- Consent must be provable by the controller, written in a clear,
  simple, accessible way, and must include the right to withdraw
  (`العدول`) by an easy route [S5912] (art. 6).
- `البيانات الحيوية البيومترية` (biometric data: face image or
  fingerprint data) is a named class [S5912].
- `المعالجة عبر الحدود` (cross-border processing) and `مسؤول حماية
  البيانات` (data protection officer) are named terms; the office is
  `مكتب الإمارات للبيانات` [S5912].

Rules for a consent line (a sign-up form, an app prompt):

1. Say what, why and who in one sentence, in the register of the
   rest of the form.
2. The action word is an affirmative act (`أوافق`, a ticked box left
   unticked by default); a pre-ticked box is a finding [S5912].
3. Keep the word for withdrawal visible: `يمكنك سحب موافقتك في أي
   وقت`. The law's word is `العدول`; the plain `سحب` is the
   reader's word. Use the plain one in the interface and the law's in
   the policy [judgment].
4. Do not write `نحن ملتزمون بالامتثال الكامل`; it is a compliance
   claim, and the agency makes none.

## Telecom and platform words

- The regulator's Arabic name is `هيئة تنظيم الاتصالات والحكومة
  الرقمية` [S5917]. Write it in full, never from memory of an older
  name.
- `الجيل الخامس` is 5G in running text; `5G` stays in Latin
  characters inside an Arabic line, with a direction check
  ([mixed lines](../../frameworks/mixed-direction-lines.md)).
- `الهوية الرقمية` names the national digital identity; the product's
  own name for the login is written as the product writes it
  [S5917] (excerpt).
- A plan's words (`باقة`, `رصيد`, `اشتراك`) follow the provider's
  published plan; the editor does not harmonise them.

## Counts inside strings

Arabic has six cardinal plural categories: zero (0), one (1), two
(2), few (3 to 10, and 103 to 110), many (11 to 99, and 111), other
(100 to 102 and the rest) [S5927]. An interface string that counts
things needs the categories the engine asks for, for example
`ولد واحد`, `ولدان`, `3 أولاد`, `11 ولدًا`, `100 ولد`. Method:
rule, never build a count by adding `s`-like suffixes; starting
point, the six forms for each counted noun; depart when the noun is
uncountable in the product; trap, one string "{n} items" left in
English order.

## Choosing: Arabic term, borrowed term or mixed form

- Arabic term (`الحوسبة السحابية`). Fits: government, health and
  finance pages; a long-form explainer. Does not fit: a developer
  audience that uses the English word. Why: the Arabic term is what a
  general reader searches and what regulators write.
- Borrowed term in Arabic letters (`ستريمنج`). Fits: youth and
  gaming copy; names of products that have no Arabic name. Does not
  fit: any line the client calls formal. Why: spelling varies from
  writer to writer, which breaks search and the term base.
- Mixed form: the Arabic term first, the English in brackets at first
  mention (`الواجهة البرمجية (API)`). Fits: a B2B page or a docs
  page. Does not fit: a headline. Why: brackets cost space and need
  a direction check.

Record the choice in the sheet; a rejected form goes under Words not used.

## Worked mini-example

Tayf Telecom (invented): `تقنية 5G ذكية بلوغاريتمات متقدمة، ونلتزم
بالامتثال الكامل لقانون البيانات.` Findings: `بلوغاريتمات`
("with logarithms") should be
`بخوارزميات` (wrong meaning, level 2); the compliance sentence is a claim
(level 2, remove). Fix: `شبكة الجيل الخامس 5G بخوارزميات تحسّن
تغطيتك.` Gloss: "5G network with algorithms that improve your
coverage." The coverage claim waits for the network's own figure.

## Failure modes

- Lifting a government sentence with its slip (`لوغاريتم`).
- Two spellings of one borrowed word in one campaign.
- A consent line with a pre-ticked box or no way out.
- A compliance claim written as brand voice.

Guidance for marketers, not legal advice; check the primary source and
note the date read before acting.
