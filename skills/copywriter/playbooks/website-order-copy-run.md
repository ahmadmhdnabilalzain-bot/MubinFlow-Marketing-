# Playbook: the copy run on a website order

Verified: 2026-12-16

## Trigger

A website order reaches copy. The order's own stages and hand-offs are
in [website order](../../industry-playbooks/website-order.md); this file
is what the senior copywriter does inside it, in what order, and what
leaves the desk. One landing page only: use
[landing page copy](landing-page-copy.md) instead.

## Map

- Inputs, line 18; order of writing, 29; the copy deck format, 66.
- Hand-offs and who reads what, 83; done when, 98; traps, 107.

## Inputs

- The `creative-brief`, the sitemap or `landing-page-spec`, the
  [message house](../library/g2/message-house.md), the claims log,
  the `keyword-map`, and the languages the client chose when asked
  (LEDGER 5bf); one beyond English and Arabic is marked "not
  Arabic-checked" (4rk). Below, "Arabic" steps run only if chosen.
- The client's business read, per
  [know the business](../../industry-playbooks/know-the-business.md).
  No page is written before it exists.
- For Arabic pages, the Arabic brand sheet, if one is signed off. If
  not, they wait for it; do not write Arabic against a guess.

## Order of writing

1. **Page table.** One row per page: reader, job, one next step, the
   search term it owns. Done when no cell is empty and no two pages
   own the same term ([whole-site copy](../library/l8/site-copy.md)).
2. **Value line and first screens.** Write the value line (one
   sentence: who it is for, what they get, why this firm) and the
   first screen of each key page, using the
   [website copy kit](../frameworks/website-copy-kit.md). Done when a
   stranger can say what the firm does and what to do next from the
   first screen alone. Most viewing time falls above the fold and in
   the first two screens, so claims that matter go there [S40101].
3. **Deeper pages before the home page**, as in whole-site copy.
   Service and product cards are written after the pages they link
   to, so each card promises only what its page proves.
4. **CTA ladder.** One primary action per page, one label per action
   across the site. Done when the label list has no near-duplicates
   ("Book now", "Reserve", "Get started" for one action).
5. **System copy.** Forms, errors, empty states, the not-found page,
   confirmations, the cookie notice and footer lines, from
   [website system copy](../frameworks/website-system-copy.md). Done
   when every state a visitor can reach has words.
6. **Search elements** for every page: title, description, first
   heading, URL words, alt text, link text. Hand them as a table;
   the web developer builds the tags (same file).
7. **Arabic as its own pages** where Arabic was chosen (5bf), never a
   mirror of the English
   ([transcreation](../frameworks/localisation-transcreation.md),
   [Arabic copy](arabic-copy-and-transcreation.md)). The register is
   Modern Standard Arabic as a newspaper writes it (4ke), unless the
   client asked for a dialect (4rh, 5bf); a social media voice is no
   such request. Done when each Arabic page stands alone and carries the
   same claims and figures as the other language pages.
8. **Reconcile figures and claims** across every page and every
   chosen language (step 9a of [landing page copy](landing-page-copy.md)).
9. **Self-check**, then the [AI-tells](../../taste/ai-tells.md) pass on
   each chosen language, then submit.

## The copy deck format

The deck is what the web developer and the reviewers receive. One row
per string, in a table or a list the developer can load, with:

- a key (`home.hero.title`), the page, and the block it sits in;
- the text in each chosen language, each its own field;
- the character count of each, and whether it may wrap or be cut;
- the state for system strings (default, error, empty, success);
- for each link or button: its purpose and its destination page;
- for each image: its alt text, or "decorative";
- the claim id in the claims log for any claim or figure.

A string that holds a number or a name is a template with a named
slot, not a sentence with the number typed in, so the figure has one
source ([UX writing](../frameworks/ux-writing-and-content-design.md)).

## Hand-offs and who reads what

- **Arabic editor**: every Arabic string, after you, before release
  ([Arabic review](../checklists/arabic-review.md)). The editor reviews; you
  apply the fix.
- **Gulf reader** (only when the site holds Arabic): a cultural read of
  the finished pages (images,
  trust cues, tone for a UAE business reader). It reads for dialect
  only where the client asked for one (4rh).
- **SEO specialist**: the search-elements table and the term map.
- **CRO specialist**: the first screens, CTA ladder and form strings,
  for their audit and test plan.
- **Designer and web developer**: the deck, with counts and wrap
  rules; direction and language attributes are theirs.
- **Creative Director**: the deck with the self-check and claims log.

## Done when

The page table is complete; every page has its strings in the deck in
each chosen language; the CTA label list is clean; every reachable state has
words; the search table is filled; figures reconcile; the claims log
holds every claim with proof; the AI-tells pass is recorded; the
Arabic editor and gulf reader (where Arabic) have returned their reads; the
pre-handoff checklist passes: [pre-handoff](../checklists/pre-handoff.md).

## Traps

- Writing English for the site, then asking for "the Arabic version".
- A card or menu label that promises more than its page says.
- Search elements left to the developer, so titles read as filenames.
- A form with labels and no error, empty or confirmation words.
- Dialect, slang or an accent the client did not ask for, sneaking
  into Arabic site copy because the social media voice was loved.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
