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
  legal and consent wording is the client's, supplied by the client
  with the legal text; our check is the automated read-back
  ([compliance](../../compliance/SKILL.md)).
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
  the client supplies the practitioner's written approval; we do not
  wait on or arrange a review; regulator wording; Meta personal-attributes rule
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

## Worked set: Safwa Home Cleaning (invented, Dubai and Sharjah)

One Responsive Search Ad set per language: 15 headlines (limit 30) and
4 descriptions (limit 90), counts with spaces [S26]. The English is the
original brief. Arabic lines are marked original (written for the
placement) or transcreated (rebuilt from the English idea, not its
words). No phone digits, no keyword insertion, no superlatives, no
"free". Each line goes to the arabic-editor with its English, count and
pairings; the Arabic is an illustration until the editor and the
gulf-reader pass it. Format: id (count, label), then the text.

**English headlines**

- H1 (22, original):
  Home Cleaning in Dubai
- H2 (21, original):
  Book a Cleaner Online
- H3 (27, original):
  Cleaners at Your Door Today
- H4 (22, original):
  Trained Cleaning Teams
- H5 (29, original):
  Know the Cost Before You Book
- H6 (21, original):
  Deep Clean for Villas
- H7 (22, original):
  Price Set by Home Size
- H8 (20, original):
  Slots Open This Week
- H9 (26, original):
  Move-Out Cleaning in Dubai
- H10 (25, original):
  Hourly or Full-Day Visits
- H11 (19, original):
  Pay After the Visit
- H12 (18, original):
  Ask Us on WhatsApp
- H13 (24, original):
  A Clear Quote in Minutes
- H14 (23, original):
  Dubai and Sharjah Homes
- H15 (21, original):
  Book Your Clean Today

**English descriptions**

- D1 (76, original):
  Trained cleaners, your supplies or ours. The price is shown before you book.
- D2 (70, original):
  Villa, apartment or move-out clean. Pick a slot online or on WhatsApp.
- D3 (71, original):
  Send rooms and size, get a clear quote in minutes. Pay after the visit.
- D4 (68, original):
  We serve homes in Dubai and Sharjah. Ask on WhatsApp, no obligation.

**Arabic headlines**

- H1 (18, transcreated):
  تنظيف منازل في دبي
- H2 (23, transcreated):
  احجز فريق تنظيف أونلاين
- H3 (21, original):
  فريق تنظيف عندك اليوم
- H4 (15, transcreated):
  طاقم تنظيف مدرب
- H5 (22, transcreated):
  اعرف التكلفة قبل الحجز
- H6 (16, transcreated):
  تنظيف عميق للفلل
- H7 (23, transcreated):
  التسعير حسب مساحة البيت
- H8 (24, original):
  مواعيد متاحة هذا الأسبوع
- H9 (21, transcreated):
  تنظيف ما قبل الانتقال
- H10 (26, transcreated):
  زيارة بالساعة أو ليوم كامل
- H11 (17, transcreated):
  الدفع بعد الزيارة
- H12 (17, transcreated):
  اسألنا على واتساب
- H13 (19, original):
  عرض واضح خلال دقائق
- H14 (18, transcreated):
  لبيوت دبي والشارقة
- H15 (17, transcreated):
  احجز تنظيفك اليوم

**Arabic descriptions**

- D1 (55, transcreated):
  فرق مدربة، وأدواتك أو أدواتنا. يظهر لك السعر قبل الحجز.
- D2 (66, transcreated):
  تنظيف فلل وشقق وما قبل الانتقال. اختر موعدك أونلاين أو على واتساب.
- D3 (74, transcreated):
  أرسل عدد الغرف والمساحة واستلم عرضاً واضحاً خلال دقائق. الدفع بعد الزيارة.
- D4 (56, transcreated):
  نخدم بيوت دبي والشارقة. اسألنا على واتساب بلا أي التزام.

Pairing read: "تنظيف" is the service word and sits in several Arabic
headlines; no two headlines share a whole phrase, no headline repeats a
description, and "price" and "pay after" never contradict ("the price is
shown" and "pay after the visit" are both true on the page). Pin none;
if the client insists, pin only H1 (the service and the city). Method:
count, read every pair, then cut the repeated phrase, not the verb.

**Meta and WhatsApp, each in its own voice**

- Meta primary text
  EN (60): Book a cleaner without the wait. Pick a slot, see the price.
  AR (53): حجز التنظيف لا يحتاج أسبوعاً. اختر موعدك وشاهد السعر.
- Meta headline
  EN (32): Home cleaning, price shown first
  AR (31): تنظيف المنزل والسعر أمامك أولاً
- WhatsApp start message
  EN (34): Hello! Which home are we cleaning?
  AR (21): هلا! أي بيت نجهزه لك؟
- Prompt 1
  EN (5): Villa
  AR (4): فيلا
- Prompt 2
  EN (9): Apartment
  AR (3): شقة
- Prompt 3
  EN (14): Move-out clean
  AR (21): تنظيف ما قبل الانتقال

The primary text stands alone inside 125 characters. The start message
is warmer than the Search copy and the prompts are short enough to tap;
address stays neutral for all adults. "هلا" and "نجهزه" are Gulf-leaning
and run only after the attested-usage check. Method: write each
placement for its reader, then count; never reuse the Search text.

## Worked example: Daleel Home Care

Arabic Search set for Abu Dhabi and Al Ain: headlines "تصليح مكيفات
أبوظبي" (19), "فني عندك خلال ساعتين" (20); description "فنيون معتمدون في
أبوظبي والعين. اتصل أو راسلنا الآن، والسعر قبل الشغل." (70). The agent
sends the three lines with English, counts, pairings and the sheet to
the arabic-editor; the call asset carries the number. Negatives:
"وظائف", "وظيفة", "مجانا", "مجاناً". Caption for the Al Ain social
set uses "نجيك اليوم" only after the gulf-reader
attested-usage check confirms it.
