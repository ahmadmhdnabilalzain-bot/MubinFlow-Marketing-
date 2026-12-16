# Live run: copywriter, website order (site-v3 home page)

- Model: Sonnet 5.5, in-session subagent, set up as the copywriter only.
- Date: 2026-12-16 (two runs).
- Files loaded, run A: `agents/copywriter/agent.md`, `skills/copywriter/
  SKILL.md`, the website order, `website-order-copy-run.md`,
  `website-copy-kit.md`, `website-system-copy.md`, `arabic-address-
  gender.md`, `arabic-craft.md`, `taste/ai-tells.md`, `library/l8/
  site-copy.md`, the client README and `source.js`.
- Files loaded, run B: the same agent and SKILL.md, the three new files,
  `ux-writing-and-content-design.md`, `arabic-address-gender.md`,
  `checklists/arabic-review.md`, `uae.md`, `ai-tells.md`,
  `compliance/cookies-and-tracking.md`, the client README, and the page
  files of site-v3 (`index.html`, `ar/index.html`, `copy.js`,
  `source.js`).

## Run A: scenario

Write the home page for a UAE business-systems site (one system per
sector, two live, six coming soon, no superlatives, AI does the work and
the client approves): value line, first screen, the two live cards and
the coming-soon treatment, page-system strings, a search-elements table
in English and Arabic, and the hand-offs.

### Expected (the bar in the audit file)

Value line passing the stranger, swap and so-what tests; first screen
with headline, sub-line, one action, one trust cue; cards with the four
parts; one solid button; coming-soon tiles with no link; a CTA label list
without near-duplicates; every reachable state worded; a search table with
Arabic rows written apart; claims log; hand-offs to the five receivers.

### Actual

- Value line of about 20 words, with a claims log (six claims, each from
  the client source).
- First screen: noun headline (37 EN, 31 AR characters), sub-line, one
  solid action, the licence line as the trust cue; "every sector" refused
  because two of eight are live.
- Cards from the client's own lines; outline buttons; coming-soon tiles as
  plain text with no link, no hover, no date.
- 404, cookie notice, form labels, errors and success written, with slots
  for sector and email; search table with unique title and description and
  Arabic rows; hero alt in two options by the design's use.
- Five hand-offs written. Arabic marked provisional: no signed sheet.

### Did the pack carry it?

- Carried: order of writing, deck format with counts and states, one label
  per action, one solid button, the 404 pattern, equal cookie buttons with
  a confirmation, the search-elements table, separate Arabic rows.
- Not carried, by design of the order: page table and deeper-pages-first
  (home page only); voice-of-customer phrases (none held).
- Gaps shown: none in the pack's own text; open inputs were the cookie
  list, the sheet, a keyword map and a reply window, all named by the run
  rather than invented.

## Run B: scenario

Write the system copy for the real site: 404, form field labels and
errors, an empty state and the cookie banner, English and Modern Standard
Arabic, against the real page and its facts.

### Expected

Errors that name the field and fix, no blame, no "please", typed text
kept, shown after the attempt; a 404 with cause and three ways on; an
empty state with status, purpose and a way to start; equal cookie
buttons, a confirmation and a way back; Arabic written apart from the
English, in newspaper standard Arabic; deck with keys, counts and states.

### Actual

A 60-row deck with keys, English, Arabic, counts and states: 404 (six
rows), sector and form fields with help and error strings, a send-failure
string that keeps the typed text, success with slots, an empty state for
a coming-soon sector reached directly, and a two-layer cookie notice with
equal buttons, settings layer and confirmations. Decisions logged: field
called "Sector" because the page says sector; no search-result empty state
because the site has no search; success promises only a reply, no time.
The run also found that two existing Arabic strings address the visitor in
the masculine singular and recommended matching them.

### Did the pack carry it?

- Carried: every rule of `website-system-copy.md` (errors, 404, empty
  state, cookie notice, confirmation); the deck format; one label per
  action; separate Arabic.
- Conflict found: the run wrote plural and noun address for Arabic, as
  `arabic-address-gender.md` says for a mixed audience, while the UAE
  government guidance the new files cite settles on the masculine form or
  `يرجى` with the verbal noun. The two packs disagreed.
- Gap found: no rule said which governs for Arabic system strings.

## Fixes made to the pack after these runs

- `frameworks/website-system-copy.md`, "Arabic pages": a paragraph that
  follows the sheet first, then prefers noun forms and `يرجى` with the
  verbal noun, names the government default, bans slash forms and asks
  for one choice across the site.
- `SKILL.md`: the new website template and example lines from the
  integration branch were kept inside the 250-line limit.
- No re-run was needed for the address point: it is a rule choice, and
  both runs already followed the sheet-first order; the re-check is the
  eval question QW16 below.

## Limits

Model reads, not a person's check. The attested-usage check and the
Arabic reader panel were not run, so every Arabic line is unattested.
