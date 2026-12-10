# Arabic craft

Verified: 2026-12-06

Use to write, brief or review any Arabic copy for the UAE and Gulf. The test:
the Gulf reads it and does not sense a translation, shown by attested use.
Arabic text in this pack is written for natural Gulf reading; items marked
`[unverified]` need the attested-usage check.

## Register: Modern Standard Arabic or Khaleeji

1. **MSA** (الفصحى المبسطة, plain standard Arabic) is the safe default
   for text that must read to every Arabic speaker in the Gulf and
   beyond: websites, legal and medical copy, articles, email, press.
2. **Khaleeji (Gulf) Arabic** suits social posts and customer
   characters aimed at Gulf locals; it feels closer and warmer. The
   client's `arabic-brand-sheet` decides the register per channel,
   voice-overs included; until it says otherwise use standard Arabic
   or the white dialect, and a Gulf line only where the sheet confirms
   it and the client's reader has agreed. Practitioner guidance puts
   MSA at formal and corporate content and regional dialects at
   marketing and social [S69].
3. **The middle path** for most brands: light MSA with Gulf vocabulary
   and rhythm. Avoid heavy Levantine or Egyptian forms unless the
   audience is those communities; the UAE audience is mixed, so
   check the nationality mix in the brief.
4. **Rules about dialect**: a 2013 report said ad language had to be
   MSA or the local Emirati dialect, which the 2018 media guide I read
   does not repeat, so treat it as unverified [unverified]. A 2025
   report described a planned policy restricting Emirati dialect and
   national dress in social ads to Emirati citizens; its status was not
 confirmed [S70]. Do not write in Emirati dialect for a non-Emirati
   persona without checking current rules with the Account Manager.
5. Take the register from the `arabic-brand-sheet`, by channel; the
   voice guide points to it and does not decide it again.

## Write it in Arabic

1. Start from the brief and customer phrases in Arabic, not from the
   English text ([voice of customer](voice-of-customer.md)).
2. Use Arabic sentence rhythm: longer connected sentences with
   conjunctions are natural; do not chop into English-style
   fragments. Verb-first sentences are natural.
3. Avoid calques: English idioms and structures carried word for word.
   Typical tells: "في نهاية اليوم" for "at the end of the day", overuse
   of passive, stacked genitives (إضافة), "قم بـ + noun" for every
   verb.
4. Choose the register of the CTA: "احجز الآن" (book now) is direct
   and normal in ads; "احجزي موعدك" (feminine) or "احجز موعدك"
   (masculine) are gendered, see below.
5. Cultural fit: hospitality, family, respect, generosity are strong
   frames; direct comparison and boasting are weaker. Seasonal
   greetings follow [UAE](../uae.md).

## Gendered address

Arabic verbs and pronouns mark gender. For mixed audiences the
masculine plural or singular is the conventional default [unverified].
Options, in order of preference [judgment]:

1. Rephrase to avoid addressing a gender: nouns and impersonal forms
   ("موعدك مع الاستشارة" instead of "احجزي"; "الحجز متاح على واتساب").
2. Use the plural: "احجزوا" is less personal; fine for community
   posts.
3. Target a gender knowingly: a service or campaign for women is
   written in the feminine and the deliverable states it; the rule,
   the hidden-form trap and a worked case are in
   [address and gender](arabic-address-gender.md).
4. Do not show slashes like "احجز/ي" in headlines; reserve them for
   forms.

## Numerals and punctuation

- Digits: Western (0 to 9) and Eastern Arabic-Indic (٠ to ٩) both
  appear. Unicode's locale data sets Western digits as the default for
  Arabic in the UAE, with Eastern as the native alternative [S73].
  So choose by brand and audience, apply it consistently, and keep
  prices, phone numbers and dates in one family inside a piece
  [judgment].
- Phone numbers and prices keep left-to-right order; do not reverse
  them in the layout [S69].
- Punctuation: use the Arabic comma ، semicolon ؛ and question mark ؟
  in Arabic text; the Arabic semicolon appears in Unicode locale data
  [S73]; other code points [unverified]. Do not mix Latin commas into
  Arabic sentences.
- Quotation: use « » or " " consistently; follow the client's style.

## Latin names in right-to-left text

1. A brand or product name in Latin inside Arabic can display in the
   wrong place, and trailing punctuation or numbers can attach to the
   wrong run. In HTML, wrap each opposite-direction phrase in its own
   element with a direction attribute; where markup is impossible,
 Unicode isolates or direction marks fix it [S71].
2. Set the direction of the page or block to right-to-left and use
 logical rather than left/right layout properties [S72].
3. In social captions you cannot add markup: place the Latin name
   mid-sentence rather than at the very end, and add a direction mark
   if the platform shows punctuation on the wrong side. Test the
   caption in the platform preview before approving [judgment].
4. Keep brand names in Latin script unless the brand has an official
   Arabic form (use it as written).

## Layout for bilingual material

- Arabic lines run wider than English in practitioner
 reports [S69] and need more line height [S74]; give designers the
  Arabic text and counts before layout.
- Mirror the reading order, not the media controls or numerals.
- Bilingual captions: choose by audience. Arabic first when the account
  is Arabic-led; never alternate sentence by sentence. Mark
 the language of each block for screen readers [S54][S55].
- Put each language's call to action inside its own block.

## Arabic keywords and hashtags

1. Search behaviour: most Arabic queries are long-tail and keyword choice
   depends on the dialect of the audience; build the list from attested queries
   [S69].
2. Spelling variants (hamza on alef, alef maqsura vs ya, ta marbuta vs
   ha) affect matching and typed queries; write the standard form and
   ask the SEO Specialist to check variants in the keyword tool
   [unverified].
3. Hashtags: write Arabic tags in Arabic script, join words with an
   underscore, and pair a few Arabic and English tags [unverified].
   Check each tag for unintended meanings and religious sensitivity.

## Review procedure

Use the [Arabic review checklist](../checklists/arabic-review.md). Done when the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`) has run on each item without
the English and its sheet is filled in, or the deliverable lists what was not
attested and the risk.

## Failure modes

- Machine translation passed through unreviewed.
- A Levantine-sounding ad for Emirati customers.
- Reversed prices or phone numbers in a layout.
- English hashtags on an Arabic post with no Arabic tags.
- Using a greeting from the wrong occasion.
