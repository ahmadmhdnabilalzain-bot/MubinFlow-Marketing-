# Company profile: what it holds, in what order

Unit CK1, round 29. Read 2026-12-11. Nothing here changes code or a
pack. Craft knowledge is tagged `[judgment]` unless a source is given.
Sources are in `sources.md`.

## What we already have, and what is missing

Covered (build on it, do not repeat it):

- Brand files: `packages/brand-kit/README.md` (lockups, four variants,
  colour tokens, guide page, favicon and app icons, checks). Source in
  `packages/brand-kit/src/` (`lockups.ts`, `guide.ts`, `colour.ts`).
- Print output: `packages/brand-kit/src/print-*.ts` (one-page print PDF
  with bleed and marks, CMYK by a named profile, PDF/X-3 marking by
  Ghostscript, ink and resolution preflight). One page at a time.
- Print craft: `skills/graphic-designer/frameworks/print.md`,
  `packaging-and-finishing.md`, `playbooks/prepare-print-files.md`.
- Arabic and bilingual: `skills/graphic-designer/playbooks/bilingual.md`,
  `frameworks/arabic-type.md`, `skills/copywriter/frameworks/
  localisation-transcreation.md`, `arabic-craft.md`.
- Copy by sector: `skills/copywriter/frameworks/sector-hospitality.md`,
  `sector-real-estate.md`, `sector-government.md`, `sector-luxury.md`,
  `sector-fmcg.md`. No sector page for trade, contracting, professional
  services or health.
- Client facts to collect: `skills/client-onboarding/playbooks/
  write-client-brief.md` (line 24 names the company profile as a
  document to take from the client).
- Invoice facts: `skills/managing-director/uae.md` lines 39 to 51
  (Article 59 particulars, e-invoicing dates) and
  `skills/client-onboarding/uae.md` line 71 (finance issues invoices).

Missing (the build must add):

- No pack or playbook for a company profile as a document: page plan,
  length, sector order, proof pages, bilingual edition choice.
- No sector pages for trade, contracting, professional services, health.
- Nothing writes a multi-page document, a letterhead, a card, a
  signature, a vCard or a deck. The brand kit stops at one-page print.
- No editable source output (DOCX, PPTX, IDML, Google formats).
- No trade-licence confirmation step in the client intake (see
  `confirm-items.md`).

## The profile in one sentence [judgment]

A company profile is the document a buyer, bank, tender office or
partner reads to decide whether to take a meeting. It answers four
questions in order: who are you, can you do it, who has trusted you,
how do I reach you. Design serves that order; it is not a brochure of
adjectives.

## Core order (all sectors) [judgment]

1. Cover: name (Arabic and English), mark, one line, year. No photo
   unless it is the client's own work.
2. Contents page, for 12 pages or more.
3. Who we are: one page. Founded, where, what we do in one sentence,
   size (people, sites, years), three facts a buyer can check.
4. Message from the owner or manager: half a page, optional, only if
   signed and approved by the named person.
5. What we do: services or products, one block each, plain nouns.
6. Proof: projects or clients with consent, figures with a source and a
   date, certificates the client holds (as the client states them).
7. How we work: steps, the team that does it, standards followed.
8. People: leadership, with consent for each photo.
9. Credentials: licence, registrations, memberships, insurance, bank
   or tender details as the client chooses to show them.
10. Contact: addresses, phones, email, web, map, QR to the site.

Length bands [judgment]: short profile 6 to 8 pages for a small firm;
standard 12 to 20; tender or contracting 24 to 40 with appendices. A
one-page capability sheet and a 10-slide deck are cut from the same
source (see `kit-items.md`).

## By sector

Each sector keeps the core order and moves or adds blocks. All lists
are `[judgment]` and need the client's own facts; none is a rule.

### Trade (import, export, wholesale, distribution)

- Lead with range and reach: product groups, brands carried (only
  with the brand owner's permission), countries served, stock and
  logistics, warehouse size.
- Add: price-list request route, minimum order, payment and delivery
  terms as the client states them, catalogue QR.
- Proof: customer types (retail chains, hotels) rather than names
  unless consent; years of supply; port and customs facilities.
- Credentials: trade licence activity line, customs code if held,
  chamber membership. Confirm each (see `confirm-items.md`).

### Contracting and construction

- Lead with capability and capacity: classes of work, value bands of
  projects delivered, plant and workforce, sites.
- Add: project sheets (one page each: client type, scope, value band,
  duration, location, our role, photo, completion year), health and
  safety record, quality and environmental systems held, insurance.
- Order change: projects come before "how we work"; the project
  sheets form an appendix when more than six.
- Credentials: trade licence activity, authority approvals and
  contractor classification, ISO certificates as held (name the
  certificate body and the number only as the client supplies them;
  never claim a certification the client does not show). Confirm.
- Arabic matters: tender offices and public clients often read the
  Arabic first; the Arabic edition must be complete, not a summary.

### Professional services (consulting, legal-adjacent, accounting,
engineering, design, agencies)

- Lead with people and method: the profile sells judgement, so
  biographies are real content, not an appendix.
- Add: service lines with typical outcomes, engagement model, fee
  basis only if the client wants it shown, sectors served, thought
  leadership list.
- Regulated services (legal, audit, medical, financial advice):
  advertising rules differ by regulator; route wording to
  `compliance` and show the client's licence details as supplied.
- Proof: matters or engagements as anonymous case studies unless the
  client consents; never imply results.

### Hospitality (hotels, restaurants, venues, events)

- Lead with the place: photography leads, text is short.
- Add: capacities (rooms, seats, halls), facilities, menus or
  packages, group and corporate offers, location and access, awards
  as received (with year and body).
- A hospitality profile is a sales kit for corporate buyers and event
  planners; a guest-facing brochure is a different piece. Copy rules:
  `skills/copywriter/frameworks/sector-hospitality.md`.
- Halal and alcohol wording follow `compliance`; the designer shows
  only what the client has confirmed.

### Health (clinics, dental, wellness, pharmacies, labs)

- Lead with who treats you and how you care: doctors, specialties,
  facilities, languages spoken, insurance networks as the client
  states them.
- Add: services list in plain words, patient journey (book, visit,
  follow up), equipment, opening hours, emergency route.
- Rules: health advertising is regulated; before and after images,
  outcome promises, "best" or "number one" claims, and doctors'
  titles and photos need the facility's licence details and the
  regulator's approval route. Mark these as items to confirm; route
  to `compliance`. Do not state any specific rule from this study.

## Bilingual layout

Options, with the case for each [judgment]:

1. Two editions, one per language (recommended default): each is
   complete and designed natively; no shrinking, no compromise.
   Cost: two print runs and two files to keep in step.
2. Back-to-back (tête-bêche) binding: English from the front, Arabic
   from the back, meeting in the middle. One object, two covers.
   Arabic reads right to left, so the Arabic half binds on the right
   edge of its own reading direction; check the spine with the printer.
3. Parallel columns or facing pages: Arabic on the right page, English
   on the left, same content in the same blocks. Best for short
   profiles of up to 12 pages. Text length differs (Arabic runs
   shorter or longer by block), so the grid needs flexible blocks.
4. Digital only: one PDF with a language switch on page one, or two
   PDFs. The site holds the live version.

Rules for every option (from `skills/graphic-designer/playbooks/
bilingual.md` and `uae.md`, which already hold the detail):

- Design the Arabic beside the English from the same grid, not a
  mirror at the end. Numbers, logos and charts do not mirror.
- Page order and page numbers follow each language's direction.
- Photographs: re-crop rather than flip when they carry text,
  logos or a recognisable place.
- Arabic spelling, names and any transliteration pass the
  attested-usage check (ledger 4cx) before print; no native speaker
  is on the team, so every Arabic line gets the read-back described in
  `prepare-print-files.md` step 11.
- Company names: give the English and Arabic forms exactly as on
  the licence; never retranslate or re-spell them (confirm).
- Dates: Gregorian first; add Hijri only when the client asks.

## Tests before the profile goes out [judgment]

- A stranger finds the company's activity, location and a phone number
  in 10 seconds from the cover and the last page.
- Every number has a year and a source the client can show.
- Every photograph has a licence line or the client's consent.
- Every claim has passed `compliance` where the sector needs it.
- The file opens, prints and attaches: PDF under 10 MB for email
  [judgment, check the client's mail limit], a print PDF at the
  printer's spec, and a source file the client can edit.
