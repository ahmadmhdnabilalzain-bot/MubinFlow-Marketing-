# Senior audit, words: copywriter, arabic-editor, gulf-reader

Date: 2026-12-16. Brief: `docs/briefs/w-senior-audit-words.md`. Ledger
4ke. Scope: website work for a UAE business site in English and Arabic.
Marks: covered (file and line), thin, missing. "Before" is the pack as
found; "added" names the new file. Website Arabic is Modern Standard
Arabic as a newspaper writes it, with no dialect (4ke).

## Copywriter

### The bar: what a senior web copywriter does on this order

1. Message house and value line before any page copy.
   Before: thin. `library/g2/message-house.md` covers the house; no
   one-sentence value line or tests. Added: `website-copy-kit.md:17`.
2. Page table: one job and one next step per page, home page last.
   Before: covered. `library/l8/site-copy.md:21,25,62`.
3. First screen: headline, sub-line, one action, one trust cue.
   Before: covered in `playbooks/landing-page-copy.md:22`; no attention
   data. Added: `website-copy-kit.md:43` (NN/g scrolling study).
4. Headlines and calls to action. Before: covered,
   `frameworks/headlines-hooks-ctas.md:23,82`. Site-wide label list and
   button hierarchy: thin. Added: `website-copy-kit.md:87`.
5. Service and product cards. Before: missing for services;
   `playbooks/product-descriptions.md` is for store feeds. Added:
   `website-copy-kit.md:63`.
6. Proof, claims, figures that reconcile. Before: covered,
   `playbooks/landing-page-copy.md:68`, `frameworks/specificity-proof-
   claims.md`.
7. UAE trust details near the first action. Before: covered,
   `playbooks/landing-page-copy.md:82`.
8. Microcopy: forms and errors. Before: covered,
   `frameworks/readability-scanning-microcopy.md:59`,
   `frameworks/ux-writing-and-content-design.md:57`.
9. Empty, not-found, confirmation and cookie-notice strings.
   Before: missing (no not-found or cookie wording anywhere).
   Added: `website-system-copy.md:40,53,62`.
10. Search elements: title, description, first heading, URL words,
    alt text, link text. Before: thin; hreflang and title width in
    `library/l8/site-copy.md:48`, article work in `writing-for-search-
    and-ai.md`; URL, alt and anchor rules missing.
    Added: `website-system-copy.md:78`.
11. Tone by page, voice kept constant. Before: thin (brand voice
    playbook only). Added: `website-copy-kit.md:117`.
12. Arabic written as its own pages in standard Arabic. Before: covered
    for pages, `library/l8/site-copy.md:48`; conflicted with the owner's
    rule, since `frameworks/arabic-craft.md:30` offered "light MSA with
    Gulf vocabulary" for most brands. Fixed: a website exception
    there and in `playbooks/arabic-copy-and-transcreation.md:20`.
13. Copy deck the developer and reviewers can load. Before: thin
    (`landing-page-copy.md:78` step 10 only). Added:
    `website-order-copy-run.md:66`.
14. Review order with the Arabic editor and gulf reader, and what each
    receives. Before: missing. Added: `website-order-copy-run.md:83`.
15. Testing and plain-language access. Before: covered,
    `frameworks/testing-copy.md`, `library/l8/plain-language-access.md`.

### Added

- `playbooks/website-order-copy-run.md`: the senior's run on an order,
  the deck format and the hand-offs.
- `frameworks/website-copy-kit.md`: value line, first screen, cards,
  CTA ladder, proof, tone by page.
- `frameworks/website-system-copy.md`: errors, empty and not-found
  states, confirmation, cookie notice, search elements, Arabic rows.
- Sources S40101 to S40111 in `sources.md`; questions in
  `evals/copywriter/website-questions.md` (QW1 to QW15).
- `SKILL.md`: a start-here line, router lines for the three files and
  `../industry-playbooks/website-order.md`; two start-here bullets
  merged and three paragraphs rewrapped to stay at 250 lines.

### Still thin

- No measured UAE conversion data for any rule; the evidence is
  usability studies and official guidance, tagged as such.
- Arabic headline and card lengths have no formula; the copy deck
  carries real counts instead.
- Privacy and terms pages: wording only, left to the compliance reader.

## Arabic editor

### The bar: what a senior Arabic editor does on this order

1. Fix the register: standard Arabic as a newspaper writes it.
   Before: thin. `frameworks/registers.md:47-52` sets website to msa
   but gave no tests for an over-ornate or stiff line.
   Added: `review-website-arabic.md:27`.
2. Business-reader courtesy and the "you". Before: covered,
   `frameworks/gender-and-address.md:15`.
3. Software terms. Before: thin; government terms only,
   `library/g4/terms-technology.md:36`. Interface words (menu, button,
   form) missing. Added: `web-ui-and-insurance-terms.md:34,59`.
4. Insurance terms. Before: takaful covered,
   `library/g4/terms-finance.md:85`; conventional words missing.
   Added: `web-ui-and-insurance-terms.md:99`.
5. Numerals, dates, currency. Before: covered,
   `frameworks/numerals-dates-currency.md:11,152`; a website default
   was not stated. Added: step 3 of `review-website-arabic.md:60`.
6. Punctuation and marks. Before: covered,
   `frameworks/punctuation-and-marks.md:16`; marks used on UAE sites
   added at step 5.
7. Typography and line length on a phone. Before: missing (print proof
   only, `library/m1/ui-strings-and-print-proof.md:90`).
   Added: `arabic-web-typography.md:27,60`.
8. Direction and mixed-script strings. Before: covered,
   `frameworks/mixed-direction-lines.md`,
   `library/m1/ui-strings-and-print-proof.md:62`.
9. Strings with plurals, truncation, placeholders. Before: covered,
   `library/m1/ui-strings-and-print-proof.md:38,90`.
10. Arabic search words. Before: covered,
    `frameworks/arabic-keywords-hashtags-handles.md:38`. Title,
    description, URL words and alt text in Arabic: missing.
    Added: `review-website-arabic.md:100`.
11. Bilingual equivalence. Before: covered,
    `playbooks/review-bilingual-equivalence.md`.
12. Names, UAE addresses. Before: covered,
    `frameworks/transliteration-of-names.md`,
    `frameworks/uae-address-format.md`.
13. Machine and calque Arabic. Before: covered,
    `frameworks/machine-and-translated-arabic.md`.
14. Whole-site review workflow: inventory by string class, one word
    per button across pages, re-read of the staging build.
    Before: missing (`playbooks/site-audit-fix-list.md` starts from an
    audit file). Added: `review-website-arabic.md:60`.
15. A blessing beside a promise. Before: covered,
    `frameworks/religious-and-cultural-phrases.md:51`.

### Added

- `playbooks/review-website-arabic.md`, `frameworks/arabic-web-
  typography.md`, `frameworks/web-ui-and-insurance-terms.md`.
- Sources S40201 to S40208; questions in
  `evals/arabic-editor/website-questions.md` (QA1 to QA15).
- `SKILL.md`: router lines for the three files and
  `../industry-playbooks/website-order.md`; three sections rewrapped to
  stay at 250 lines.

### Still thin

- Conventional insurance words beyond the base set are marked
  unverified until a policy schedule confirms them; the regulator's own
  Arabic pages could not be read today.
- Common web words (dashboard, cart, checkout, quote) are unverified
  until the client's product shows its own Arabic.
- Sound and shaping on the live page need the built site; the editor
  reports, the designer decides.

## Gulf reader

### The bar: what a senior cultural reader does on this order

1. Fix the reader, per page. Before: covered,
   `frameworks/register-by-audience-and-channel.md:13`.
2. Website register is standard Arabic, with dialect a finding.
   Before: conflicted. Line 33 said "Modern Standard or white dialect"
   and the pack's tests leaned to dialect warmth. Fixed there, with a
   link to the new playbook (`register-by-audience-and-channel.md:33`).
3. Arabic as a first-class language (parity, switcher, prominence).
   Before: missing. Added: `website-culture-and-trust-cues.md:48`.
4. Pictures, people, dress, family. Before: covered,
   `library/g4/values-and-imagery.md:75`. Site images and stock
   practice: thin. Added: `website-culture-and-trust-cues.md:67`.
5. Flags, leaders, national symbols. Before: covered,
   `frameworks/sensitivities.md:53`. Leaders' full titles: missing.
   Added: `website-culture-and-trust-cues.md:113`.
6. A blessing used as a sales tag or beside a promise. Before: covered,
   `frameworks/sensitivities.md:92`. The government's own rule added.
7. Seasonal banners, Ramadan hours. Before: covered,
   `frameworks/ramadan-and-eid-tone.md:24`.
8. Trust cues a UAE business page needs. Before: missing.
   Added: `website-culture-and-trust-cues.md:17`.
9. Respectful words for residents, elderly, people of determination.
   Before: missing. Added: `website-culture-and-trust-cues.md:93`.
10. Names, phone, Emirates ID, address in forms. Before: names covered,
    `frameworks/names-and-transliteration.md:22`; forms missing.
    Added: `website-culture-and-trust-cues.md:122`.
11. Numerals, dates, UAE week. Before: covered,
    `frameworks/numerals-and-dates.md`.
12. Humour and wordplay on a site. Before: covered,
    `frameworks/humour-and-wordplay.md`; the site rule added at step 10
    of the new playbook.
13. Sector readings. Before: covered, `frameworks/sector-readings.md`.
14. Order of passes for a whole site. Before: missing (`playbooks/read-
    a-piece.md` is for one piece). Added: `read-a-business-website.md:50`.
15. Verdict, findings, report. Before: covered,
    `playbooks/mark-findings-and-unsure.md`,
    `templates/review-read-report.md`.

### Added

- `playbooks/read-a-business-website.md`,
  `frameworks/website-culture-and-trust-cues.md`; a register fix in
  `frameworks/register-by-audience-and-channel.md`.
- Sources S40301 to S40305; questions in
  `evals/gulf-reader/website-questions.md` (QG1 to QG12).
- `SKILL.md`: start-here line and router lines for the two files and
  `../industry-playbooks/website-order.md`.

### Still thin

- The government design guidance is written for federal sites; the pack
  uses it as the nearest official statement, tagged as such, not as a
  rule for private firms.
- No official page read today states image rules for private business
  sites; imagery rules rest on that guidance and the media law pages
  already cited.
- A model reads text, not pictures it is not shown; image reads stay
  `unsure` without screenshots.

## Checks

See the worker report: validate-pack for the three roles, check-lines,
tool tests and `gen:check`. The router line to
`../industry-playbooks/website-order.md` resolves once the website
order file lands from the other worker.
