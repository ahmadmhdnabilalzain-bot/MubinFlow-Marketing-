# Locale routing and Arabic i18n engineering

Verified: 2026-12-16. Read when a bilingual English and Arabic site is
built or fixed: URLs, language choice, the switcher, text with numbers,
dates and money. Page layout and type rules are in [bilingual RTL
pages](../playbooks/bilingual-rtl-pages.md); hreflang tags and sitemaps
for search are the seo-specialist's, built to the same rules below.
Website Arabic is Modern Standard Arabic (LEDGER 4ke); a dialect only
when the client asks, then any dialect asked (4rh, 4um).

## One URL per language

- Give each language its own URL: `/en/...` and `/ar/...` on one host
  is the default for a UAE business site; English at the root with
  Arabic under `/ar/` is as sound if one rule is recorded. Google recommends
  separate URLs per language over cookies or browser settings that swap
  the text on one URL. [S46114]
- Query parameters such as `?lang=ar` are the weakest option: Google
  lists them as not recommended for locale URLs. [S46114]
- A country domain (`.ae`) or a subdomain is a client or SEO decision,
  made before the build; subdirectories are the cheapest to run and
  keep one host to secure and measure. [S46114] [judgment]
- Arabic slugs are allowed, in UTF-8, escaped when linked; the
  `qa-report` checks that one slug copies, shares and opens in the
  WhatsApp in-app browser. [S46114] [judgment]
- Each page names its language with `lang` and `dir` on `<html>`;
  Google reads the visible text, not `lang`, so keep one language in
  the content and the navigation of a page. [S46114]
- Partial translation shows the same: do not ship an Arabic page whose
  body is English under Arabic navigation. Hold the page back, or
  link the switcher to the nearest real Arabic page. [S46114]

## Choosing the language

1. First visit to a language URL: serve that URL. A shared link must
   open in the language it was shared in. [judgment]
2. First visit to the bare domain: serve the default language page,
   which also carries `x-default`. Do not redirect on a guess.
   Google advises against automatic redirects by presumed language,
   and its crawler sends no `Accept-Language` and mostly comes from
   the US, so it would never see the other version. [S46114][S46113]
3. `Accept-Language` is a hint for a first contact only. The W3C
   advice: use it as a starting point, always let the person change
   it, and remember the choice in a cookie. [S46112]
4. Do not use the visitor's IP to pick the language or hide content.
   Google calls IP analysis unreliable. [S46114]
5. A soft prompt is the safe form of a guess: a dismissible banner
   ("Read this page in Arabic?") that links to the equivalent URL and
   remembers the answer. No redirect, no modal over the hero. [judgment]
6. A stored choice (cookie) may route the bare domain on a later visit
   to that language, if the redirect is a temporary 302 and every
   language URL still answers directly with 200. [judgment]

## The language switcher

- Label each language in its own script: "English", "العربية". [judgment]
- Link to the same page in the other language; fall back to that
  language's home only when no equivalent exists, and tell the
  account-manager. Put `hreflang` and `lang` on the link.
- It is a real `<a href>` (works without script and is crawlable),
  reachable by keyboard, and sits in the header and the footer.
- Carry the query string (campaign tags) across, so a switch does not
  lose attribution. Test it with `utm_source` on the URL. [judgment]
- hreflang pairs are reciprocal; if page X names page Y, Y must name X
  or Google ignores both. Absolute URLs only. [S46113]

## Plurals, numbers, dates and money

- English has two plural forms. Arabic has six cardinal forms in CLDR:
  zero (0), one (1), two (2), few (3 to 10, then 103 to 110 and so on),
  many (11 to 99, then 111 and so on) and other (100 to 102, 200 to
  202 and so on, and fractions). [S46115]
- Never build Arabic counts as `count + " " + noun + "s"`, and never
  reuse the English singular and plural pair. Store one message with
  its plural forms per language and select with `Intl.PluralRules`.
  The select call returns `zero`, `one`, `two`, `few`, `many` or
  `other`. [S46116]
- Example (fictional): a booking page shows "3 sessions left". English
  needs `one` and `other`; the Arabic message holds all six, written by
  the Arabic writer, since the noun changes form with the number.
- `new Intl.PluralRules('ar-AE').select(n)` runs in the browser and in
  Node, so one function serves the page and the server. [S46116]
- Format with `Intl.NumberFormat` and `Intl.DateTimeFormat` using the
  locale, not string concatenation. Keep the numeral set the playbook
  fixed (Western digits for prices and phones unless the client's style
  says otherwise); say so in the `qa-report` so a locale default does
  not flip it on Arabic pages. [judgment]
- Currency: AED is shown plainly and the same way in both languages;
  see [bilingual RTL pages](../playbooks/bilingual-rtl-pages.md) step 7.
- Dates: show the Gregorian date; add the Hijri date only if the client
  asks, from a library, never a hand-written table. [judgment]

## Strings and the translation workflow

- Strings live in one file or table per language with stable keys, not
  in templates. A key with no Arabic value fails the build instead of
  showing English. [judgment]
- Never concatenate sentence pieces from different keys: word order
  differs. One key per sentence, with named placeholders.
- Freeze the English copy before Arabic is written; every English
  change after the freeze reopens the Arabic key (name an owner).
- Brand names, product names and Latin acronyms inside Arabic text keep
  their spelling, wrapped for direction (`<bdi>` or `dir`). [S14]
- Arabic is written by the `arabic-editor` and passes the Arabic gate
  (4me); no human reader is engaged. A machine draft is a draft. You do
  not sign off Arabic.
- Parity check before launch: same pages, same forms, same consent
  text, same legal pages, same image alt text in both languages.
- Form errors, emails, WhatsApp pre-filled text and the thank-you page
  follow the language of the page the person was on. [judgment]

## Checks

- `/ar/` page: `lang="ar"`, `dir="rtl"`, Arabic title and description.
- `/en/` and `/ar/` name each other plus `x-default`; no redirect chain.
- Open the site with `Accept-Language: ar` and with no header: both
  receive the default page at the bare domain, no 3xx on language URLs.
- Counts 0, 1, 2, 5, 11, 100 show the right Arabic form.
- Switcher keeps the page and the tags; the cookie remembers a choice.
