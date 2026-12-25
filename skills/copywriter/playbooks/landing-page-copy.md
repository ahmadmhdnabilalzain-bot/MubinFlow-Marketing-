# Playbook: landing page and website copy

## Trigger

A `landing-page-spec` (from the Conversion Specialist) or a site build needs
page copy. Inputs: `landing-page-spec` (sections, goal, traffic
source), `cro-audit` (what to fix on an existing page),
`creative-brief`, `creative-direction`, voice guide, proofs the client holds,
`keyword-map` and `seo-change-set` for organic pages, the ad copy that feeds the
page.

## Steps

1. **Read the spec and the traffic.** Which ad or search query lands
   here; the stage ([awareness stages](../frameworks/awareness-stages.md));
   the one conversion. Done when the stage and action are written in
   the header.
2. **Write the message hierarchy before any copy**: the promise in one
   sentence; three reasons to believe; the biggest objection; the
   risk reducer. Done when each reason has a proof from the claims
   log ([specificity and proof](../frameworks/specificity-proof-claims.md)).
3. **Write the first screen.** Headline that repeats the ad's promise
   in the ad's words, unless the facts do not carry it (3a);
   sub-headline with the mechanism or who it is for;
   primary CTA; one trust cue (rating with count and date, licence,
   years). Done when a fresh reader agent, given only the ad and the
   screen, says it is the right place [judgment].
3a. **Ad promise check, before the first screen.** List each promise
    in the ad and check it against the client's price list, extras and
    terms. A promise such as "no surprises" beside a page that lists
    priced extras: do not repeat a promise the facts do not carry. Write
    the true promise, flag the ad for change, ask for the old ad to be
    withdrawn, and date the end of any seasonal offer. The gate runs
    `scripts/promise-check.mjs` over both language pages. Done when the
    script's list is answered line by line. Worked case:
    [gym](../examples/gym-promise-check.md).
4. **Write sections in the spec's order**: problem or situation (if
   stage 2), how it works in three steps, proof (reviews, numbers,
   named credentials), offer detail and price logic, objections as FAQ,
   final CTA. Use [copy structures](../frameworks/copy-structures.md)
   per section, not for the whole page.
5. **Write objection answers in the customer's words**: price, trust,
   time, "what if it goes wrong". Pull them from
   [voice of customer](../frameworks/voice-of-customer.md). Done
   when the five most frequent objections each have an answer.
6. **CTA and microcopy**: repeat the same CTA label after each proof
   block; write form labels, helper text, errors and the
   confirmation message
    ([microcopy](../frameworks/readability-scanning-microcopy.md)).
   Done when the thank-you message states what happens next and when.
7. **Search layer** for organic pages: title, description, h1, subheads
   from the `keyword-map`, per
   [search and AI answers](../frameworks/writing-for-search-and-ai.md).
8. **Bilingual pages**: write each language as its own page with its
   own URL and the language switcher text in each language. Arabic
   pages are mirrored in layout; give the designer the reading order
   ([Arabic craft](../frameworks/arabic-craft.md)).
8a. **Isolate number runs.** In Arabic text, set each Latin-digit run,
   phone number and price as one isolated run so the bidi algorithm
   keeps its order; the method and tests are in [digits and
   bidi](../../uae-market/digits-and-bidi.md), "What to test" and the
   isolate fix: follow it, do not restate it. One digit set per page.
   Then run a script over the Arabic blocks that lists every digit run
   outside an isolate; done when it lists none, and the result is in
   the self-check.
9. **Policy pass** and claims log; sector rules (healthcare approvals,
   tax accuracy dates) in the checklist.
9a. **Reconcile every figure before it prints.** List each number,
    price, date, count and hour on the page with its source document.
    Where two sources disagree, print neither: write the conflict in
    the change log (line, both sources, what differs) for the account
    manager to settle with the client. The same figure on two pages
    comes from the same row of the list. Worked case (invented): a
    clinic's opening hours differ between its brochure and its booking
    page; the hours line stays blank on both pages, the log names the
    two documents, and the account manager asks which is current.
    Done when no printed figure rests on a contested source.
10. **Annotate for the designer and developer**: character counts per
    block, what may wrap, what must stay together, link purposes,
    the language attribute for each language section.

## Trust details for the UAE

Put cash on delivery (if offered), the delivery promise with its
conditions, returns, and the licence number or registration where the
sector requires one near the first CTA and in the footer. Delivery and
returns wording follows `delivery-returns.md` and price wording
`pricing-promotions.md` in the [ecommerce](../../ecommerce/SKILL.md)
pack; language, direction and structure notes go to the Web Developer with
the `copy-deliverable`. Licence
numbers must be as the client's regulator issued them.

## Decision points

- **Long or short page**: write as long as the doubt needs and no
  longer [judgment]. Length follows the cost and risk of the decision
  and what the reader already knows, not stage alone. No vendor
  figure on word count shows a method, so none is quoted; concise,
  scannable, objective text did test better for usability in the
  Nielsen Norman studies (usability, not sales) [unverified]. Use a
  layered page: a visitor who has decided gets a short hero and a
  button; one still doubting gets layers below it, each opening with
  its own claim so a scanner still gets the case. Test the length.
- **Price on the page**: show a range or "from" when price is the
  top objection and ops can honour it; otherwise explain how pricing
  is set and how to get one.
- **Social proof**: use counts with dates and sources; specific
  quotes with permission; never invent.
- **Two audiences on one page**: split pages unless the spec says
  otherwise; flag to the Conversion Specialist.

## Quality gate

Headline matches ad; one primary action; each section has a proof or
a reason; claims logged; counts, limits and alt text noted; Arabic
page reviewed; policy and sector checks done.

## Output

`copy-deliverable` with sections in page order, each with its text,
Arabic, character counts and design notes.

## Failure modes

- A hero that describes the company, not the visitor's problem.
- Features in the headline, benefits buried in section five.
- Three competing CTAs in the first screen.
- FAQs that avoid the objection people ask.
- Medical or tax copy that promises an outcome.

## When results are bad

Check traffic quality, then message match, then first-screen clarity,
then proof, then form friction, in that order; hand test ideas to the
Conversion Specialist with your variants labelled by variable.

## Effort

A full page in two languages: one to two days with revisions.

## Reading evidence and how to use it (read 2026-12-14)
- Of the users the Nielsen Norman Group watched on new pages, 79 per
  cent always scanned and 16 per cent read word by word [S12415]. The
  study is of English pages on a screen; whether the same holds for
  Arabic right-to-left pages is not shown there, so test both
  languages and do not assume the pattern mirrors `[unverified]`.
- On usability tests of the same facts written four ways, concise text
  (half the words) scored 58 per cent better, a scannable layout 47,
  objective language 27, and all three together 124 per cent better
  [S12415]. The study measured task usability, not sales; treat it as
  the reason to cut words and boasts, not as a promised lift.
- Eyetracking of 232 users gave an F-shaped pattern: two horizontal
  sweeps then a vertical scan down the left edge. The first two
  paragraphs must carry the message, and each subhead or bullet should
  start with the information-carrying word [S12416].
- Readers disliked promotional language with boastful subjective
  claims; credibility falls when a page visibly exaggerates [S12415].

## Methods
1. **Front-load by line.** Write the headline, then read only the first
   two words of every subhead and bullet; they must carry the sense.
   Rule: if the skim of first words tells no story, rewrite. Depart in
   Arabic: read down the right edge and send it through the Arabic gate (4me).
2. **One idea per paragraph.** The reader skips a second idea that the
   first words did not catch [S12415]. Split, do not join.
3. **Replace each boast by a fact.** "Best", "leading", "premium" go
   unless the claims log holds a proof ([specificity and proof](
   ../frameworks/specificity-proof-claims.md)).
4. **Layer by doubt.** Hero for the decided, proof for the unsure, FAQ
   for the objecting; every layer opens with its claim so a scanner
   still gets the case. Trap: a long page where every layer opens with
   a vague title.
5. **Cut by half, then restore.** Cut the draft to half its words; put
   back only what a stated doubt demands. Trap: cutting the delivery
   or price condition, which the UAE reader needs.

## Traps
- Applying the F-pattern as a layout law: it is a rough shape that
  moves with images and price boxes [S12416].
- Short copy on a high-doubt purchase (treatment, property, finance):
  length follows the doubt.
- A hero that is clever and a subhead that says the fact: swap them.
- Testing headline wording while the offer is the problem.

## Choosing
- Short page: fits a low-cost, familiar, ad-matched action; does not
  fit a high-risk decision with several objections.
- Layered long page: fits a considered purchase or a regulated
  service; does not fit an impulse buy where layers delay the button.
- Objective plain wording: fits most UAE service and retail pages;
  claims-led luxury copy fits only where the brand voice and the proof
  hold ([luxury sector](../frameworks/sector-luxury.md)).
- Separate Arabic and English pages: fit bilingual audiences with
  different questions; one translated page does not fit, since doubts
  differ by language.
Choose by the cost of a wrong decision to the reader, the traffic
stage and the language, not by a house habit.

Sources: [S12415], [S12416].
