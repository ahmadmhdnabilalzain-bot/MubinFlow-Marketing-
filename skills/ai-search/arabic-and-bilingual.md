# Arabic and bilingual considerations

Verified: 2026-12-06. Language and culture facts for the UAE live in the
[uae-market](../uae-market/SKILL.md) pack (languages file); this file
adds only what changes for AI search. Little first-party guidance exists
for Arabic AI
search; most rules below are judgment and say so.

## What is documented

- Google rolled AI Mode out in Modern Standard Arabic (Fush'a) among 38
  new languages, and English AI Mode had launched earlier in the Middle
  East and North Africa [S39].
- Google says its systems understand synonyms and meaning, so a page
  need not match every phrasing [S3].
- ChatGPT search uses approximate IP location for local answers [S40].

## Practical rules [judgment]

1. **Write real Arabic pages**, not machine-translated copies. Use Modern
   Standard Arabic, with Gulf phrasing where the audience is local. Put every
   page through the gulf-reader's attested-usage check
   (`../gulf-reader/frameworks/attested-usage.md`).
2. **Parity of facts**: the same price, hours, licence and services in
   both languages. Mismatch is the top cause of wrong AI answers.
3. **One URL per language**, linked with hreflang, each page fully
   in its language. Done when Google's URL Inspection shows the right
   language version indexed.
4. **Both names**: the brand in Arabic script and Latin script, in
   page titles, Organization `name` and `alternateName`, profiles
   [S36]. Example: "عيادة سحاب للجلدية" (Sahaab Skin Clinic).
5. **Spelling variants**: list common transliterations and Arabic
   forms (ي/ى, ة/ه) on the About page once, naturally.
6. **Test in both languages**: run every prompt in English, Arabic and
   a mixed query, as UAE users code-switch.
7. **Text, not images**: Arabic text inside images cannot be read by
   crawlers [S35].
8. **Right-to-left**: keep correct `dir="rtl"` and `lang` attributes so
   agents read order and labels [S35].

## Failure modes

- Arabic page auto-redirected by browser language so bots see only
  English.
- Arabic page thin compared with English; answers cite English only.
- Mixed-script brand name split in answers. Detect with the prompt set.

## Reporting

Report Arabic and English visibility apart; the rule and its test are in
[measurement](measurement.md). Paid placements in AI answers have no
Arabic ad language listed by Google today; see
[paid in answers](paid-in-answers.md).

## Open questions

- Whether citation rates differ by language is not published by any AI
  company; measure per client [judgment].


## Choosing

- Brief: English page cited, Arabic absent. Write a real Arabic page
  with its own facts; do not machine-translate and publish.
- Brief: Arabic page exists but thin. Expand with the same facts
  and the Arabic brand name; add local terms people use.
- Brief: bilingual page on one URL. Split to two URLs with hreflang;
  one URL per language is easier to cite and measure.
- Brief: Arabic product unsupported in an engine. Report the fact and
  skip; do not score it a failure.
