# Arabic ad copy: dialect, script variants, policy words, review

Verified: 2026-12-10

Use when specifying, receiving or building Arabic ads (Search, Demand
Gen, Meta, TikTok, lead forms, chat start messages). The copywriter
writes the Arabic; the arabic-editor reviews it; this agent decides
where it runs, fits it to the platform, and refuses what breaks
policy or the sheet. Registers, gender and numerals in depth are in
the arabic-editor pack; this file is the paid-media layer on top.
Arabic examples below are illustrations; every live line passes the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`).

## Order of work

1. Read the client's `arabic-brand-sheet` (register, address, numerals,
   fixed terms, forbidden words). It decides; this file helps where the
   sheet is silent. No sheet: ask the account manager for one before
   building, or build on the defaults and mark the ad "sheet pending".
2. Brief the copywriter per placement (table below), not one text for
   all placements.
3. Send each asset to the arabic-editor with: asset id, label
   (translated, transcreated, original), the English, the character
   count, the placement, and the pairings it can appear in.
4. Build only assets the editor passed. Record the editor's version.

## Dialect by placement

Default [judgment]: Search and landing pages in modern standard or
white dialect (standard grammar, everyday words); social captions and
chat in white dialect; Gulf words only where the sheet lists them and the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`) attests them for that
variety. Never write Emirati dialect for a non-Emirati voice (arabic-editor,
registers file).

- **Search headline** (30 limit [S26]): msa or white. "تصليح مكيفات
  أبوظبي" (19). Short noun phrases; no dialect, because a search reader
  across the Gulf and the wider region is the audience.
- **Search description** (90 limit [S26]): white dialect, one promise,
  one action, no digits for a phone [S141].
- **Button or call to action**: the plain imperative, masculine
  singular, is normal on buttons and in captions in the Gulf: "احجز
  موعدك على واتساب" (21). Not used in a formal or government register,
  or for a woman-only audience, where the sheet names the feminine
  (arabic-editor pack, gender and address file).
- **Social caption and Demand Gen**: white dialect, may carry one Gulf
  word from the sheet: "مكيفك ما يبرد؟ نجيك اليوم" (25) reads Gulf
  but short; it runs only after the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).
- **Chat start message and suggested prompts**: warmer: "هلا! وش تحتاج:
  صيانة أو تصليح؟" Keep each prompt short; the lead taps it.
- **Lead-form questions and consent text**: msa, plain and exact;
  legal and consent wording is the client's, translated by a person
  who owns the legal text ([compliance](../../compliance/SKILL.md)).
- **Women-targeted service** (Sahaab): the sheet states feminine
  address and targeting is set to women; "احجزي استشارتك" (14) on that
  ad set only. Do not use a second-person verb that states a condition
  ("هل تعانين من ...") on Meta or TikTok: the personal-attributes
  rule [S144]; use "استشارة بموعد مسبق مع طبيبة" (27).

## Script variants and what people type

1. Search terms arrive in many spellings of one word: hamza (أ إ ا),
   taa marbuta and haa (ة ه), alif maqsura and yaa (ى ي), with or
   without the article (ال), and Arabic written in Latin letters and
   numbers (Arabizi, for example "tasleeh mukayyafat"). Read the
   search-terms report every week for the first month and list the
   variants in the build [judgment].
2. Keywords: add the main spellings as phrase and exact; do not add
   every variant. Close variants may cover some; test, do not assume.
3. Negatives need every variant: "وظائف" and "وظيفة", "مجانا" and
   "مجاناً". Add each (match types: [match types](match-negatives.md)).
4. Ad text uses the standard spelling and the hamza the editor sets
   ([S141] forbids unaccepted spelling and unneeded symbols). Do not
   write ads in Arabizi unless the brief says the audience wants it;
   it fails the editor and the policy on commonly accepted spelling.
5. Diacritics: none in ads, except one that prevents a misreading.
6. Numerals: follow the sheet (Western digits by default in the pack's
   examples). Never mix both forms in one asset.
7. Punctuation: use the Arabic comma and question mark; no repeated or
   decorative marks and no all-symbol lines [S141].
8. Dynamic insertion: Arabic prefixes (و، ب، ل، ال) attach to the word
   and gender agrees across the line. Keyword insertion breaks
   grammar. Do not use it in Arabic; write fixed lines.
9. Right-to-left: preview every placement; numbers and Latin brand names
   flip in mixed lines; check in the live preview, not the sheet.

## Policy words

Platforms and sector rules turn on words. Check each against the
platform page and the sector file; do not paste lists from memory.

- Superlatives and absolutes: "الأفضل" (best), "رقم 1", "الوحيد" (only),
  "مضمون" (guaranteed), "نتائج مضمونة": need proof on file; clinics
  and finance cannot use them (compliance, healthcare and financial
  promotion files).
- Health: "علاج" (cure or treatment), "يزيل" (removes), before and after:
  doctor approval and regulator wording; Meta personal-attributes rule
  [S144]. Route: [regulated ads](regulated-ads-routing.md).
- Price and offer: "مجاني" (free), "خصم" (discount), "عرض لفترة محدودة":
  a date and terms on the page; dated claims file (compliance).
- Religious phrases ("إن شاء الله", "رمضان كريم"): fit and spelling are
  the editor's (arabic-editor, religious and cultural phrases file);
  never in a discount line that sounds careless in tone.
- Phone number in ad text is not allowed on Google [S141]; use a
  call asset.
- Repetition across headlines in one ad group is flagged [S141]; check
  pairs, as RSA lines mix in any order.

## Fit to limits

Count Arabic characters with spaces against 30 and 90 on Google [S26];
Meta and TikTok show more but truncate in feed, so write the first
125 characters to stand alone [judgment]. Arabic may run shorter than
English: use the room for the verb, not a second claim. Cutting to fit
loses verbs first: reread after any cut; return it to the author, never
trim in the build (arabic-editor, transcreated advert playbook).

## Pairings test

Responsive assets mix. Read every headline with every description and
every pair of headlines: gender, number and address agree, no repeat,
no contradiction (a price in one, "free" in another). Done when no
pairing breaks.

## Quality gate

Editor's pass on file for every asset; counts recorded; Arabic
negatives in every spelling; previews in right-to-left checked; no
phone digits in text; sheet rules applied.

## Failure modes

- English translated word for word, then "fixed" by cutting.
- Feminine address on an ad set that also reaches men.
- Gulf slang on a headline for a regional audience.
- One Arabic text for Search, social and chat.
- Negatives in one spelling only.
- A "free" or "guaranteed" claim with no page to back it.

## Worked example: Daleel Home Care

Arabic Search set for Abu Dhabi and Al Ain: headlines "تصليح مكيفات
أبوظبي" (19), "فني عندك خلال ساعتين" (20); description "فنيون معتمدون في
أبوظبي والعين. اتصل أو راسلنا الآن، والسعر قبل الشغل." (70). The agent
sends the three lines with English, counts, pairings and the sheet to
the arabic-editor; the call asset carries the number. Negatives:
"وظائف", "وظيفة", "مجانا", "مجاناً". Caption for the Al Ain social
set uses "نجيك اليوم" only after the gulf-reader
attested-usage check confirms it.
