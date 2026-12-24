# UX writing, content hierarchy and page messaging

Use when structuring page copy with the `copywriter` and the
`arabic-editor`, writing interface text, or reviewing words that
shape actions: buttons, labels, errors, empty states, confirmations.

Verified: 2026-12-16

## Who writes what

- The `copywriter` writes marketing copy in English; the
  `arabic-editor` writes and approves Arabic. The web-developer
  designs the container, the hierarchy, the limits and the microcopy
  rules, and writes the interface text in draft for them to approve.
- Words and layout are made together: design the content model, then
  write to it. A layout with dummy text fails when the real Arabic
  headline wraps to four lines.

- Route by copy kind, so each has a named owner: headlines, landing
  pages, product descriptions, about pages, case studies and FAQ come
  from the `copywriter`; page titles and descriptions from the
  `seo-specialist`; Arabic from the `arabic-editor`. You do not
  rewrite them; you give them the slot, the limit and the key words.
  [judgment]
- Keep what visitors already know: convention for navigation, forms and
  checkout; be inventive in composition and detail. [judgment]

## Order of work

0. **Know the reader.** Name who reads (a first-time visitor, a buyer
   comparing, a returning client) and write at their knowledge level;
   match the client's voice sheet, one voice in both languages.
   [judgment]

1. **Content inventory and goal.** List what the page must say, rank
   it by the visitor's questions, cut the rest. Done when each block
   answers one question.
2. **Content hierarchy.** The headline states the promise; the
   sub-line says who and how; proof follows; then the offer; then the
   action. Each section heading works alone if read in a list.
   Scanners read headings, bullets and bold; most people scan.
   [S190][judgment]
3. **Set the content limits** per component (headline aim 2 to 4 words,
   approved words stand;
   button 2 to 4 words; card text 25 words; error message one
   sentence), with an Arabic allowance of about 20 to 30% more room.
   [judgment]
4. **Write the microcopy** in a table: place, trigger, text in
   English, text in Arabic, tone. Done when every state has text.
5. **Check with real content** in both languages at 320 px and at
   200% zoom.
6. **Test comprehension:** an agent reader, given only the first
   screen's text, says what the page offers; mark UNVERIFIED if none
   ran. [judgment]

## Microcopy rules

- Buttons say the result ("Book my consultation"), not "Submit".
- Labels are visible and short; the hint goes below the field.
- Error messages say what went wrong and how to fix it, near the
  field, without blame: "Enter a UAE mobile, like 050 123 4567".
- Empty states say what is missing and give the next step.
- Confirmation says what happens next and when ("We will WhatsApp you
  within 30 minutes" only if the client commits to it).
- One term per idea: not "quote", "estimate" and "price" for one thing.
- Links name the destination, not "click here". [S10]
- Plain words: reading age of about 12; avoid jargon, especially in
  finance and healthcare, unless the audience uses it.

## Arabic UX writing

- Write natively, not word for word. Buttons are verbs in a polite
  imperative; keep the register consistent (formal Modern Standard
  Arabic for advisory and healthcare; a lighter register for retail
  only if the client's voice guide says so). [judgment]
- Numbers, currency and dates: choose digits and format once;
  "AED 150" and "150 د.إ" must not mix on one page.
- Mixed text: brand names and numbers inside Arabic keep their
  direction; test in the browser.
- Do not stretch letters or break words for justification.
- Search words: use the terms people type; see the seo-specialist's
  keyword map.

## Objections, FAQ and metadata

- Answer doubts where they arise: the price doubt beside the price, the
  trust doubt beside the form. Questions come from enquiries and
  reviews, never invented. See [CRO](cro-page-design.md).
- FAQ: question as a heading or `summary`, an answer of two or three
  lines, a link to the full page. [S45401]
- Metadata (title, description, social text, image alt) is written for
  each language by the owners above; you set the slot and length.
  Titles say the topic first; never the same title on two pages.
  [judgment]
- Status text ("Sent", "Failed, try again") sits in a polite live
  region or takes focus so a screen reader hears it. [S45400]

## SEO and content

- One `<h1>` carrying the main topic; subheadings that include the
  question people ask; short intro that answers it; schema is separate.
  See [technical SEO](../playbooks/technical-seo-changes.md).
- Do not rewrite a ranking page without the seo-specialist.

## Compliance in words

- Prices, "free", guarantees and results claims follow the compliance
  pack; healthcare and finance wording needs approval. See the
  [compliance](../../compliance/SKILL.md) pack.

## How this agent gets the result

- It writes the content model and microcopy table as an artifact for
  the `copywriter` and `arabic-editor` to approve.
- It reads the live words with `site_look` (headings, links, forms).
- It cannot judge Arabic register alone; the `arabic-editor` signs it.

## Choosing

- **Content model first, copy second**: every page with Arabic, since
  an Arabic headline can wrap to four lines. Does not fit a one-line
  change to existing copy.
- **Microcopy table** (place, trigger, English, Arabic, tone): any form
  or flow; it catches the English-only error on the Arabic page.
- **Native Arabic write** versus translated English: native for
  headlines, buttons and advice; translation only for fixed legal or
  product text, signed by the arabic-editor. [judgment]
- **Five-second test**: before launch for a landing page; skip for an
  internal tool.
- Decide by the register the client's voice guide sets and the cost of
  a misread button: payment and health get the formal register.
  [judgment]

## Failure modes

- Placeholder copy shipped.
- Headline that names the company instead of the benefit.
- Error "Invalid input".
- English-only error messages on the Arabic page.
- Two different phone numbers in the footer and the form hint.

## Worked example: Tharwa Advisory

Hero: "Corporate tax filed on time, with a named accountant". Button:
"Book a tax review" (not "Submit"). Form hint: "Mobile: 050 123
4567". Error: "Enter the company's trade licence number, like
123456". The Arabic version is written by the `arabic-editor`; the
button gets 25% more width; the spec table lists 14 microcopy rows.
