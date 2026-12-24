# Arabic and RTL: what is sourced and what is practice

Verified: 2026-12-10.

Use it before telling a client that an Arabic page "converts
better" or needs a change for right-to-left readers. Craft rules for
Arabic pages (direction attributes, fonts, forms, digits) are in
[UAE specifics](../uae.md); this file grades the evidence behind them.

## Honest position

Published, independent, behavioural evidence on Arabic web
conversion is thin. A 2015 study opens by saying research on how
Arabic shapes web interaction is scarce [S88]. A 2024-25 practical
study says RTL interface design lacks standards and that the vendor
style guides leave gaps [S89]. Do not quote any "Arabic pages convert
X per cent more" figure; I found no primary source for one
[judgment].

## Claims, graded

Grade A: a primary study you can open. Grade B: a study with a stated
limit. Grade C: practice, no study found.

- Arabic readers scan a mirrored F, down the right side of the
  content column; attention to the beginning of lines and links
  holds as in English. Nielsen Norman tested sites in the UAE, among
  other countries, and reports it [S87]. Grade A, 2011, small
  moderated tests; sample size not recorded in the page.
- Mirror the layout of an Arabic site: swap left and right
  [S87]. Grade A for the guideline, not for a size of effect.
- Users moved between Arabic and English versions with reversed
  layouts without trouble; for one global site the same source says
  keep left to right, and stay consistent within a site [S87]. This
  clashes with the common agency rule "Arabic pages must be RTL".
  Practice here: build separate Arabic pages in RTL, because the
  client's Arabic readers expect it, and test it if volume allows
  [judgment].
- Menu on the right for Arabic pages: 25 Arabic-speaking students
  rated Arabic pages more positively with a right-hand menu on
  appeal, usability and trust, while English pages showed no
  difference [S88]. Grade B: screenshots shown briefly, ratings not
  behaviour, one small sample.
- Numerals and Latin text inside Arabic run left to right within the
  right-to-left line, so prices, phone numbers and Latin brand names
  need correct bidi markup [S90]. Grade A for the rendering rule.
- Arabic reviewers and testimonials beat translated ones; Khaleeji
  copy beats formal Arabic for casual brands; Arabic WhatsApp
  first-line copy lifts replies; Arabic-Indic digits convert
  better: Grade C, practice only. Do not present these as findings.
  We write formal Modern Standard Arabic, dialect only
  when the client asks. Test where traffic allows
  ([test statistics](test-statistics.md)).

## How to use the grades

1. In an audit, tag an Arabic finding with its grade. A C item goes
   into the backlog as a hypothesis with its ICE score, never as a
   defect ([backlog](../playbooks/hypotheses-and-backlog.md)).
2. Fix defects that need no evidence: broken bidi (a phone number
   reversed, a price with the currency on the wrong side), text that
   will not wrap, untranslated buttons, Latin-only validation. These
   are errors, not preferences.
3. Compare Arabic and English sessions on the same device and source
   before blaming the translation; the segments differ
   ([analytics](analytics-for-cro.md)).
4. Check Arabic copy before and after: five to six Arabic
   task-visitor runs ([user research](../playbooks/user-research.md)).
   The arabic-editor reviews the
   language.
5. For a test of Arabic against a machine translation, randomise by
   visitor within the Arabic-browser segment, not by site language, or
   the groups differ before the page does [judgment].

## Markup rules, re-read 2026-12-14 [S15720]

- Set the base direction in markup (`dir="rtl"` with `lang`), never with
  CSS alone [S15720].
- Use logical properties (`margin-inline-start`, `padding-inline-end`,
  start and end alignment) so the layout flips without a second style
  sheet; avoid left and right in attribute values [S15720].
- For user-written or mixed text, `dir="auto"` on the container and
  `<bdi>` around names or labels, so a Latin name in an Arabic line does
  not pull punctuation to the wrong end [S15720].

## Choosing

- Claim "Arabic converts better": do not make it; test the client's own
  Arabic and English pages by language segment.
- Bilingual site build: one template with logical properties, language
  switch on every page; not two forked sites.
- Mixed lines (Arabic with Latin brand, price, phone): isolate the runs
  and check on a phone.
- Few Arabic visitors: fix the markup and the form first; wait on copy
  tests until the segment has volume.

## More traps

- Mirroring icons that must not mirror (a play button, a clock, a phone).
- Numerals and currency order changing between languages without a rule.
- Testing Arabic only on a desktop in English browser settings.

## Worked mini-example (fictional)

Daleel Home Care asks to "move the whole site to Arabic first because
Arabic converts better". Its Arabic sessions convert at 3.1 per cent
and English at 4.4 per cent, but Arabic is 80 per cent mobile and
mostly from Instagram. Answer: the gap is a source and device gap
until proved otherwise; fix the three Grade-A defects found (phone
number reverses, price with currency on the wrong side, form rejects
Arabic names), then test the Arabic first screen against the English
translation within Arabic-browser visitors. No Arabic-conversion
figure is quoted.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
