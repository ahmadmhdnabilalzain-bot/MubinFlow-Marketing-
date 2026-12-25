# Arabic and bilingual considerations

Verified: 2026-12-14. Language and culture facts for the UAE live in the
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

1. **Write real Arabic pages**, not machine-translated copies. Use formal
   Modern Standard Arabic; a dialect only when the client asks. Put every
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



## Language signals read from Google, 2026-12-14

- Three ways to declare language versions (HTML link tags, HTTP
  headers, sitemap) are equivalent to Google; pick one and keep it,
  since mixing them only makes errors harder to find [S14053].
- Each version lists every version, itself included; `x-default`
  names the page for any language not listed [S14053].
- Sitemap form needs the `xhtml` namespace and one `url` entry per
  version, each carrying the full set [S14053].
- Arabic with no region (`ar`) serves all Arabic readers; add `ar-AE`
  only where UAE-specific facts differ [judgment].

## Advanced methods

1. Fact parity table. One row per fact (price, hours, licence,
   address, phone) with the Arabic and English value and the page
   URL; any mismatch is fixed before any prompt test.
2. Query-form set. For each money page write the query as Modern
   Standard Arabic, Gulf phrasing, transliterated Latin ("Arabizi")
   and English; run all four and record which language the answer and
   the cited page come in.
3. Entity pairs. Record the brand in Arabic and Latin on the About
   page, in Organization `name` and `alternateName`, and in each
   profile; test that an answer names the same entity in both
   languages [S36].
4. Cited-language audit. For 20 prompts, list the language of every
   cited source; if the Arabic prompt cites English pages, the Arabic
   page is missing or weaker.
5. Mixed-direction check. View the page with long Latin names inside
   Arabic text; punctuation and numerals must not jump order in the
   rendered page and in the extracted text.

## More Choosing

- Brief: UAE clinic with Arabic and English patients. Real Arabic
  pages, parity table, four query forms. Why not an auto-translate
  plugin: facts drift and the wording is unnatural.
- Brief: tourism brand with many nationalities. Add the languages the
  client chooses (5bf), one URL each; do not add languages that cannot be
  checked before release.
- Brief: B2B firm, English-only buyers. Keep Arabic brand names for
  entity matching, not a full Arabic site. Why not a full site: no
  demand to serve.

## More traps

- A language switcher that sets a cookie and keeps one URL: bots see
  one language only.
- `x-default` pointing at a page that redirects by browser language.
- Arabic text in an image or PDF only.
- Testing only English prompts and calling the Arabic result
  "not applicable".

## Choosing

- Brief: English page cited, Arabic absent. Write a real Arabic page
  with its own facts; do not machine-translate and publish.
- Brief: Arabic page exists but thin. Expand with the same facts
  and the Arabic brand name; add local terms people use.
- Brief: bilingual page on one URL. Split to two URLs with hreflang;
  one URL per language is easier to cite and measure.
- Brief: Arabic product unsupported in an engine. Report the fact and
  skip; do not score it a failure.
