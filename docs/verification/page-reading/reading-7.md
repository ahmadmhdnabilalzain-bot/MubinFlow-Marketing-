# Page reading: unit reading-7

The list is every .md under skills/creative-director,
skills/graphic-designer, skills/logo-designer and
skills/business-kit-designer: 512 pages.

Result: 512 of 512 pages read whole, by 16 fresh in-session readers, four
at a time. The unit lead judged the readers' points; the lead did not
re-read every page.

Planted faults: five, in five parts, in a scratch copy only. All five were
found, none missed. An earlier round, with other plants, stopped on the
weekly usage limit and is not counted.

Mended: 117 pages, 186 changes. Not mended: 10 pages with a
point left for the lead or judged no fault. Clean: 385 pages.

## Left open for the lead

- The generated owner-terms block (every pack's `owner-terms.md`) has an
  agent show the cost of work to a client who cuts a budget. Source is the
  generator, not these pages.
- "Another country: decline in one line" stands beside "no client is
  turned away" (business-kit SKILL, creative-director scope page).
- Urdu and Hindi variants are "not offered" (graphic-designer `uae.md`),
  against every order taking the client's language (5bf).
- The self-check's floor of seven of ten moves, beside the pass mark of
  90 (4uc).
- A kit order "swaps" a dropped item (open-the-kit-job), beside no change
  orders (4qy).
- The Rimal guidelines example makes burnt orange the core colour though
  the client had a green (4lu); the carousel example keeps the green.
- The Fujairah leads example: its daily iOS figures do not add up to its
  total, and the halving covers days before the fault.
- The before-and-after page's payments line follows a known company line;
  a copywriter rubric under evals/ uses the same words.
- Outside this list: `skills/uae-market/tone-imagery.md` greets Ramadan
  "before" the month, against the announcement rule.

## Checks

- Line lengths: pass. Pack validator on the four packs: pass.
- Tool tests that name a changed page: 222 pass, 0 fail.
- `regen.sh`, `npm run pool:chk` and `check-names.mjs`: pass.
- Line-audit rows refreshed for every mended page; hashes and line counts
  checked by a script against the files. `tools/line-audit.mjs check`
  stops with "Cannot create a string longer than 0x1fffffe8 characters",
  so it did not confirm the rows.

## Mended pages: what it said, what it says, rule

- skills/business-kit-designer/checklists/pre-handoff.md L3: was "A pass names
  the file or the person who checked it."; now "A pass names the file or the
  check that ran.". Why: never say a person checked; no person is waited for.
- skills/business-kit-designer/examples/hadaf-book-plan.md L21: was "Ask the
  printer for an 8-page signature,"; now "Have the client ask the printer for
  an 8-page signature,". Why: nobody of ours contacts a vendor.
- skills/business-kit-designer/examples/request-recorded-in-task.md L30: was "a
  send outside the client's own users is a release a person makes."; now "a
  send outside the client's own users needs the client's own release.". Why: no
  person on our side is ever waited for.
- skills/business-kit-designer/examples/wahat-fleet-and-facade-sizing.md L32:
  was "ask the landlord if the band can grow."; now "have the client ask the
  landlord if the band can grow.". Why: nobody of ours contacts real people.
- skills/business-kit-designer/examples/wahat-fleet-and-facade-sizing.md L46:
  was "Installer says "15 days"; asked in writing:"; now "Installer says "15
  days"; the client asks in writing:". Why: nobody of ours contacts a vendor.
- skills/business-kit-designer/examples/wahat-fleet-and-facade-sizing.md L51:
  was "it lands Friday 1 October. We ask, and never promise the date."; now "it
  lands Friday 1 October. The client asks; we never promise the date.". Why:
  nobody of ours contacts a vendor.
- skills/business-kit-designer/examples/warda-small-budget-triage.md L18: was
  "the menu is a free digital price list."; now "the menu is a digital price
  list.". Why: no page or agent states "free" for our service.
- skills/business-kit-designer/examples/warda-small-budget-triage.md L21: was
  "## Free digital kit"; now "## Digital kit, no print cost". Why: no page or
  agent states "free" for our service.
- skills/business-kit-designer/examples/warda-small-budget-triage.md L40: was
  "so no spare day: ask the printer in writing for the date,"; now "so no spare
  day: the client asks the printer in writing for the date,". Why: nobody of
  ours contacts a vendor.
- skills/business-kit-designer/frameworks/arabic-setting-and-kashida.md L198:
  was "- Ragged right, no justification:"; now "- Ragged left, aligned right,
  no justification:". Why: contradicts another line on the page.
- skills/business-kit-designer/frameworks/bilingual-options.md L21: was "check
  the spine with the printer."; now "state the spine side in the print spec.".
  Why: nobody of ours contacts a vendor.
- skills/business-kit-designer/frameworks/card-library-uae-sectors.md L167: was
  "Not for: a client with no Arabic reader to check the other face."; now "Not
  for: a client who did not choose Arabic.". Why: Who does the work (Arabic
  checked by tools and agents) / never refuse, never drop a language.
- skills/business-kit-designer/frameworks/formats-and-libraries.md L61: was
  "our own IDML templates; an IDML of this job needs an outside designer with
  InDesign, a..."; now "our own IDML templates; we do not supply an IDML of
  this job, and the PDF, SVG and EPS...". Why: Who does the work (no owner or
  designer waited for, we hire no staff).
- skills/business-kit-designer/frameworks/print-arithmetic.md L99: was "and ask
  the account manager to confirm with the printer before the margin is fixed
  [jud..."; now "and ask the client to confirm it with their printer before the
  margin is fixed [judgment].". Why: Who does the work (no account person
  waited for, nobody of ours calls a vendor).
- skills/business-kit-designer/frameworks/sector-hospitality.md L63: was "Ask
  the client for better pictures, or make generated ones with a disclosure
  record, be..."; now "Ask the client for better pictures of the real place, or
  lead with something else; a ge...". Why: Pictures (a real product is shown by
  its own photograph).
- skills/business-kit-designer/library/f2/colour-and-proofs.md L120: was
  "Starting point: name one master (a Pantone number), buy a physical swatch,";
  now "Starting point: name one master (a Pantone number), have the client buy
  a physical swatch,". Why: Money spent goes to the owner / page contradiction.
- skills/business-kit-designer/library/f2/finishes-reference.md L60: was "its
  own layer [S5211]. Keep text 1 mm from cut and fold lines [S5212]."; now "its
  own layer [S5211]. The die maker's floor is text 1 mm from cut and fold lines
  [S521...". Why: contradicts another page.
- skills/business-kit-designer/library/f2/make-certificates-and-vouchers.md
  L51: was "UV ink or a hologram foil (the printer supplies; ask, needs the
  owner's approval to spe..."; now "UV ink or a hologram foil (the printer
  supplies; the client decides and pays).". Why: Who does the work (owner never
  waited for; only our spending goes to the owner).
- skills/business-kit-designer/library/f2/make-id-and-passes.md L80: was "-
  Security-grade features (hologram overlay, UV): the supplier's; needs the
  owner to sp..."; now "- Security-grade features (hologram overlay, UV): the
  supplier's; the client decides an...". Why: Who does the work (owner never
  waited for).
- skills/business-kit-designer/library/f2/paper-stocks.md L39: was "300 to 400
  gsm (350 by default)"; now "300 to 400 gsm (350 is a common start)". Why:
  contradicts its own page and another page.
- skills/business-kit-designer/library/j3/image-rules.md L47: was "with
  disclosure, never a person shown as their staff."; now "with disclosure, only
  for a setting or mood: never their real product, place or staff.". Why: a
  real person or real product is shown by their own photograph.
- skills/business-kit-designer/library/j3/office-templates.md L96: was "Needs
  the owner: paid fonts and Microsoft 365 are the client's."; now "Paid fonts
  and Microsoft 365 are the client's own spend.". Why: nothing goes to the
  owner except money spent, public thing under a brand, contacting people,
  deleting data; no person....
- skills/business-kit-designer/library/j3/sector-events.md L47: was "A
  last-minute event: printer's template and a digital proof."; now "A
  last-minute event: one plain layout of ours and a digital proof.". Why: no
  templates; designs are made for the client.
- skills/business-kit-designer/library/m7/einvoice-layout.md L77: was "Misfit:
  a client expecting us to produce the file; refuse and name the provider
  route."; now "Misfit: a client expecting us to produce the file; offer the
  layout and name the provid...". Why: never refuse a client outright; offer a
  way.
- skills/business-kit-designer/playbooks/build-the-data-sheet.md L39: was "1.
  Send the client the empty sheet in plain words, with the list of documents to
  attach..."; now "1. Fill what the client's documents show, then ask only for
  what is missing, in plain w...". Why: look first, never ask what can be
  found; no fixed list.
- skills/business-kit-designer/playbooks/find-the-direction.md L133: was "-
  Three written directions then two built faces:"; now "- Six to ten written
  directions then two built faces:". Why: contradiction.
- skills/business-kit-designer/playbooks/make-social-and-whatsapp-kit.md L26:
  was "A Canva or Figma link is the client's choice; we ship files unless they
  supply an account."; now "A Canva or Figma link is the client's choice to
  build; we ship files.". Why: no Figma connection; never ask for an account
  login.
- skills/business-kit-designer/playbooks/open-the-kit-job.md L30: was "If none
  exists, the plan must say "brand basics" are set in the brief and approved by
  t..."; now "If none exists, tell the client the kit starts when the logo
  service has made a signed...". Why: no logo means the logo service first.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L20: was
  "every other item is free and digital."; now "every other item is digital,
  with no print cost.". Why: never state "free" or a zero.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L28: was
  "Show: items, total, left, reserve, free."; now "Show: items, total, left,
  reserve, digital.". Why: never state "free" or a zero.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L33: was "6.
  Free digital kit that carries the idea:"; now "6. Digital kit, no print cost,
  that carries the idea:". Why: never state "free" or a zero.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L6: was "make
  the rest free and digital,"; now "make the rest digital with no print cost,".
  Why: never state "free" or a zero.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L74: was "|
  items moved to free digital |"; now "| items moved to digital |". Why: never
  state "free" or a zero.
- skills/business-kit-designer/playbooks/triage-a-small-budget.md L79: was
  "moved to free digital or later."; now "moved to digital or later.". Why:
  never state "free" or a zero.
- skills/business-kit-designer/tools.md L127: was "- InDesign, Canva and Figma,
  unless the client supplies the account. No IDML"; now "- InDesign, Canva and
  Figma: the agents hold no connection. No IDML". Why: no Figma connection;
  never ask for an account login.
- skills/business-kit-designer/tools.md L143: was "Opened here as a zip with
  the required parts; not yet opened in InDesign itself, so ope..."; now
  "Opened here as a zip with the required parts; not yet opened in InDesign
  itself, so sen...". Why: no person waited for; no templates.
- skills/business-kit-designer/tools.md L51: was "the outline route, or the
  printer converts by its own sheet. Say which in the hand-off;"; now "the
  outline route; never leave the printer to convert. Say which in the
  hand-off;". Why: contradiction.
- skills/creative-director/checklists/script-review.md L8: was "Run `node
  tools/ad-script-check.mjs <script.json>` first. A script that fails goes
  back..."; now "The check `tools/ad-script-check.mjs` runs on the script
  first. A script that fails goe...". Why: scripts are run by the step loop,
  never "run it".
- skills/creative-director/checklists/vendor-and-craft-checks.md L15: was "- [
  ] One reference called who is not on the vendor's list."; now "- [ ] The
  client calls one reference who is not on the vendor's list.". Why: nobody of
  ours phones or calls anyone.
- skills/creative-director/checklists/vendor-and-craft-checks.md L21: was "- [
  ] Hire or long freelance engagement: sent to the managing director; short
  freelance..."; now "- [ ] Any hire or freelance engagement is the client's
  own decision; the agency hires n...". Why: we hire no staff / no person on
  our side.
- skills/creative-director/examples/daleel-review-decision.md L49: was "-
  Change wanted: add a 60 per cent dark scrim behind subtitles or move them to
  the dark..."; now "- Change wanted: move the subtitles to the dark lower
  band, or darken the shot itself t...". Why: no floating plate behind text
  over a picture.
- skills/creative-director/examples/tharwa-creative-brief.md L19: was "- Round
  dates: round 1 due 2026-12-14; round 2 due 2026-12-17."; now "- Round dates:
  round 1 due 2026-12-14; round 2 (the landing-page hero only) due 2026-12...".
  Why: one free round per social piece (SKILL.md L18).
- skills/creative-director/examples/tharwa-creative-brief.md L60: was "Hook, in
  full: en "From 1 July, check this one thing before you file.""; now "Hook and
  static headline, 7 words: en "From 1 July, check this before filing."". Why:
  no person on our side is waited for.
- skills/creative-director/examples/wadi-home-crisis.md L60: was "everything
  else we published this season. From now on, no design with Arabic text
  goes..."; now "everything else we published this season. From now on, no
  design with Arabic text goes...". Why: no human review claimed; never say a
  person checked.
- skills/creative-director/frameworks/ad-format-library.md L73: was "looks
  human and is cheap to test. Arabic notes: write by a real hand or a checked
  font;..."; now "looks human and is cheap to test. Arabic notes: code draws
  the words in a checked font;...". Why: no person on our side is ever waited
  for.
- skills/creative-director/frameworks/ad-rejections.md L73: was "best." A mark
  must be drawn by a named maker with rights assigned in writing; a
  generat..."; now "best." A heap of generations is not a design: a picked mark
  may echo a real one and bre...". Why: logo symbol is designed by a picture
  model; code draws lettering only; "no image model touches a logo" is wrong.
- skills/creative-director/frameworks/ai-asset-direction.md L101: was
  "confirmed from an official page [unverified]. Check with the NMA (formerly";
  now "confirmed from an official page [unverified]. Have the client ask the
  NMA (formerly". Why: nobody of ours contacts anyone.
- skills/creative-director/frameworks/ai-asset-direction.md L145: was "product,
  dial or engraving, the answer is a real macro plate or the Arabic editor's
  art..."; now "product, dial or engraving, the answer is the client's own
  macro photo or artwork set b...". Why: no Arabic person exists; code sets
  words.
- skills/creative-director/frameworks/ai-asset-direction.md L75: was "- Add
  human authorship you can document: composite, paint over, set type, edit.
  Keep th..."; now "- Keep the layered file and the prompt log of each
  composite, type setting and edit; th...". Why: no person of ours is waited
  for; never say a person did or checked it.
- skills/creative-director/frameworks/coaching-makers.md L195: was "-
  One-to-one coaching session: fits a new maker; a written note fits a senior
  maker wit..."; now "- A longer written coaching note: fits a new maker; a
  short note fits a senior maker wi...". Why: no meetings; contradicts the same
  page.
- skills/creative-director/frameworks/coaching-makers.md L25: was "- Hiring and
  firing humans belong to the managing director (resources and capacity,
  sen..."; now "- The agency hires and fires no people. A client's own hiring
  is the client's; you give...". Why: we hire no staff.
- skills/creative-director/frameworks/colour-accessibility.md L90: was "4.
  **Ask the printer about fringing** for fine reversed Arabic: thin joins can
  fill in..."; now "4. **Have the client ask their printer about fringing** for
  fine reversed Arabic: thin...". Why: nobody of ours contacts a vendor.
- skills/creative-director/frameworks/colour-accessibility.md L97: was "that
  block. Question to the printer: will fine reversed Arabic fringe?"; now "that
  block. Question for the client to put to their printer: will fine reversed
  Arabic...". Why: nobody of ours contacts a vendor.
- skills/creative-director/frameworks/creative-operations.md L67: was "- Hold a
  weekly 20-minute creative review; batch decisions."; now "- Review each piece
  as it arrives; nothing waits for a set day.". Why: no studio meetings or
  review calls; review is by agents, per piece.
- skills/creative-director/frameworks/creative-operations.md L96: was "- Weekly
  20-minute review: fits a team with several live assets; not a single-asset
  job."; now "- Review as each piece arrives: fits every job; no piece is held
  for a batch.". Why: no studio meetings or review calls; review is by agents,
  per piece.
- skills/creative-director/frameworks/freelancers-studios-talent.md L188: was
  "companies and one DOP-led freelancer. The CD asks for three reels with
  credit lines, ru..."; now "companies and one DOP-led freelancer. The CD
  advises the client to ask for three reels...". Why: nobody of ours phones
  anyone.
- skills/creative-director/frameworks/freelancers-studios-talent.md L19: was "-
  The managing director owns: hiring staff, engaging a freelancer for over 90
  days, and..."; now "- The agency hires no staff. Hiring and freelance
  engagements in this page are advice t...". Why: we hire no staff; no person
  on our side does or approves work.
- skills/creative-director/frameworks/freelancers-studios-talent.md L35: was "-
  The managing director decides. Their rule: hire when the role is needed above
  60 per..."; now "- The client decides. A rule to offer them: hire when the
  role is needed above 60 per c...". Why: we hire no staff; no person on our
  side does or approves work.
- skills/creative-director/frameworks/freelancers-studios-talent.md L76: was
  "5. Call one reference who is not on the vendor's list."; now "5. The client
  calls one reference who is not on the vendor's list.". Why: nobody of ours
  phones anyone.
- skills/creative-director/frameworks/handling-client-notes.md L101: was "5.
  **What each costs**: hours, money, what moves, in writing."; now "5. **What
  each moves**: hours, dates, scope, in writing; no figure.". Why: no change
  orders, no manual price; contradicts L174 and L185 of the same page.
- skills/creative-director/frameworks/handling-client-notes.md L131: was "will
  see it; if too late, put the cost of change in writing (time, money, effect)
  and l..."; now "will see it; if too late, write what the change moves (time,
  scope, effect); a new dire...". Why: no change orders, no manual price;
  contradicts L174 and L185 of the same page.
- skills/creative-director/frameworks/handling-client-notes.md L134: was "state
  the cost in hours and what moves (a date, a scope)."; now "state what it
  moves (hours, a date, a scope).". Why: no change orders, no manual price;
  contradicts L174 and L185 of the same page.
- skills/creative-director/frameworks/handling-client-notes.md L183: was
  "plainly; a new direction after the pick is refused (4rk); a fact
  correction"; now "plainly, with the way on (4gi): a new piece from the
  package or a new order; a new dire...". Why: no change orders, no manual
  price; contradicts L174 and L185 of the same page.
- skills/creative-director/frameworks/handling-client-notes.md L29: was "- A
  widening of scope is the client's decision: say what it costs and send it to
  the ac..."; now "- A widening of scope is a new order (4qy): say what it
  moves, with no figure, and send...". Why: no agent states a price; price is
  shown before paying.
- skills/creative-director/frameworks/hero-film-craft.md L129: was "cinema
  included unless the buyer's sheet asks otherwise."; now "cinema included; a
  sheet that asks for 4K is told we do not supply it (5ay).". Why: films 720p
  or 1080p only, no 4K; contradicts L11.
- skills/creative-director/frameworks/ramadan-copy.md L11: was ""Ramadan
  Kareem" and "Ramadan Mubarak" before and during the month;"; now ""Ramadan
  Kareem" and "Ramadan Mubarak" from the announcement evening and during the
  month;". Why: contradicts ramadan-phases.md L20-22 (fine only from the
  announcement evening).
- skills/creative-director/frameworks/scope-and-automated-review.md L103: was
  "6. **A demand for a human read** goes to the managing director in writing,
  with the rea..."; now "6. **A demand for a human read** is answered at once:
  we have no Arabic reviewer (4vi)....". Why: no Arabic reviewer or native
  reader exists; nothing waits for a person.
- skills/creative-director/frameworks/scope-and-automated-review.md L70: was
  "b. **Raise the risk of no human signer** in writing to the managing director
  only (4gi)..."; now "b. **Seek no human signer.** No piece is held, and no
  exception is made, for want of a...". Why: no person on our side is ever
  waited for.
- skills/creative-director/frameworks/scope-and-automated-review.md L78: was
  "Done when the review-decision shows the check's tool, date and result, and
  the risk not..."; now "Done when the review-decision shows the check's tool,
  date and result.". Why: no person on our side is ever waited for.
- skills/creative-director/frameworks/sector-fmcg.md L81: was "- Arabic on pack
  is read first by many; set it by an Arabic typographer, with the produ...";
  now "- Arabic on pack is read first by many; code sets it, checked letter by
  letter, with th...". Why: Who does the work: no designer or native reader of
  ours; Arabic is checked by tools and agents.
- skills/creative-director/frameworks/sector-luxury.md L77: was "luxury codes;
  Arabic is not decoration. Give it a proper line, set by an Arabic
  typogra..."; now "luxury codes; Arabic is not decoration. Give it a proper
  line, set by code, with a call...". Why: Who does the work: no designer or
  native reader of ours.
- skills/creative-director/frameworks/signoff-dates-and-fixed-slots.md L109:
  was "3. **If it does not fit,** name the honest date or the overtime."; now
  "3. **If it does not fit,** name the honest date.". Why: Money: no manual
  price, no change orders, no price stated by an agent.
- skills/creative-director/frameworks/signoff-dates-and-fixed-slots.md L117:
  was "1 hour short: say so, with the next window or the overtime price."; now
  "1 hour short: say so, with the next window.". Why: Money: no manual price,
  no change orders, no price stated by an agent.
- skills/creative-director/frameworks/signoff-dates-and-fixed-slots.md L31: was
  "3. **List three working patterns:** the client approver's, the seller's and
  your own pr..."; now "3. **List two working patterns:** the client approver's
  and the seller's (our own work...". Why: Who does the work: no person on our
  side is waited for, we hire no staff.
- skills/creative-director/frameworks/small-budget-ideas.md L74: was "6. Voice
  note and image for WhatsApp, 30 s: Sara's own voice reading the minute.
  "Hear..."; now "6. Story clip and image, 30 s: Sara's own voice reading the
  minute. "Hear it from her."". Why: Services: no WhatsApp or SMS marketing.
- skills/creative-director/frameworks/typography-arabic-latin.md L66: was "-
  Calligraphy against modern type: commission calligraphy for a logotype that
  will live..."; now "- Calligraphy against modern type: a calligraphic style,
  drawn by code, suits a logotyp...". Why: Who does the work: we hire no staff,
  nobody of ours contacts anyone; code draws lettering.
- skills/creative-director/library/j1/brief-a-craft-direction.md L100: was "-
  **Verbal briefing on a call.** Only as a supplement; never the record."; now
  "- **Spoken briefing.** Not available: there are no calls; the brief is
  written.". Why: Who does the work: nobody of ours phones, meets or calls
  anyone; no briefing meeting.
- skills/creative-director/library/j1/cgi-vfx-direction.md L74: was "rounds are
  used (one on a social piece, two on a website or logo)."; now "rounds are
  used (one on a social piece, two on a website or logo); offer the way on:
  a...". Why: Who does the work: never refuse a client outright; offer a way.
- skills/creative-director/library/j1/insight-mining.md L29: was "2.
  **Interview the situation, not the opinion.** Ask for the last time,"; now
  "2. **Read the client's interviews by situation, not opinion.** Look for the
  last time,". Why: Who does the work: nobody of ours meets or calls anyone;
  contradicts same page L16.
- skills/creative-director/library/j1/insight-mining.md L54: was
  "([uae-market](../../../uae-market/SKILL.md)). Run interviews in the
  participant's langu..."; now "([uae-market](../../../uae-market/SKILL.md)).
  Ask the client to run interviews in the p...". Why: Who does the work: nobody
  of ours meets or calls anyone; contradicts same page L16.
- skills/creative-director/library/j1/insight-mining.md L58: was "## Starting
  points - Interview"; now "## Starting points for the client's own research -
  Interview". Why: Who does the work: nobody of ours meets or calls anyone;
  contradicts same page L16.
- skills/creative-director/library/j1/set-and-suite-practice.md L10: was "Use
  it when you are on set, on a call with the director, or in the edit and grade
  revie..."; now "Use it when advising on a set, or reviewing cuts and grades
  of our films.". Why: Who does the work: nobody of ours meets or calls anyone.
- skills/creative-director/library/j1/set-and-suite-practice.md L74: was "-
  **Edit-suite review in person.** Fits cuts where rhythm matters."; now "-
  **Review played through in order.** Fits cuts where rhythm matters.". Why:
  Who does the work: nobody of ours meets or calls anyone.
- skills/creative-director/library/j9/partnership-ideas.md L19: was "- Rule:
  score the partner on audience overlap, value overlap and conflict
  (exclusivity,..."; now "- Rule: score audience overlap, value overlap and
  freedom from conflict (3 = none; excl...". Why: contradiction.
- skills/creative-director/library/j9/partnership-ideas.md L68: was "values 2,
  conflict 0 (score 5 of 9)"; now "values 1, freedom from conflict 2 (score 5
  of 9)". Why: contradiction.
- skills/creative-director/library/j9/playbook-platform-brief.md L21: was "8.
  Capacity pass: [studio capacity](studio-capacity.md); run the script."; now
  "8. Capacity pass, only for a client's own team: [studio
  capacity](studio-capacity.md);...". Why: contradiction / no staff.
- skills/creative-director/library/j9/playbook-platform-brief.md L32: was "-
  Capacity: hours, utilisation."; now "- Capacity (client's own team only):
  hours, utilisation.". Why: contradiction / no staff.
- skills/creative-director/library/j9/playbook-platform-brief.md L41: was "-
  Hours fit under the utilisation line."; now "- A client team's hours fit
  under the utilisation line.". Why: contradiction / no staff.
- skills/creative-director/library/m15/copy-direction.md L69: was "An advert or
  post headline of 8 or more fails review unless approved."; now "An advert or
  post headline of 8 or more fails review.". Why: 7 words at most on a static
  ad or post.
- skills/creative-director/library/m15/design-and-whiteboard-tools.md L46: was
  "design tool. A client who works in their own tool gets viewer rights (a free
  Figma view..."; now "design tool.". Why: client never sees how work was made;
  no Figma connection.
- skills/creative-director/playbooks/client-presentation.md L63: was "head, a
  counsel, a sponsor). Route each disagreement before the meeting:"; now "head,
  a counsel, a sponsor). Route each disagreement before you reply:". Why: no
  meeting with a client.
- skills/creative-director/playbooks/client-presentation.md L99: was "-
  Presenting five options. Detect: the client chooses the safest."; now "-
  Options with no recommendation. Detect: the client chooses the safest.". Why:
  contradiction.
- skills/creative-director/playbooks/creative-brief.md L97: was "18. **Order
  the client's questions:** scope and what is being made come first, then
  for..."; now "18. **Ask only what the work needs,** in open talk that follows
  the client (5by), one s...". Why: open interview, no fixed list, no stages.
- skills/creative-director/playbooks/pitch-and-defend-an-idea.md L121: was "-
  Say at the start which parts are smart-made and which tools made them; never
  let the..."; now "- Say at the start which parts are concept frames or
  generated scenes, and never name t...". Why: client never sees how work was
  made or model names.
- skills/creative-director/playbooks/pitch-and-defend-an-idea.md L124: was "-
  Show the human decisions: who chose, who edited, who checked rights."; now "-
  Show what was chosen, what was cut and why the rights are clear.". Why: never
  say a person checked something; no human team claimed.
- skills/creative-director/playbooks/pitch-and-defend-an-idea.md L149: was
  "once (4yc) (4rk, `request-routing`)."; now "once (4yc) (4rk,
  `request-routing`). The way on (4gi): a new piece from the package or...".
  Why: never refuse a client outright; offer a way.
- skills/creative-director/playbooks/production-direction.md L51: was "prompt
  as brief, human finishing, log."; now "prompt as brief, finishing, log.".
  Why: no person on our side is waited for; no human team.
- skills/creative-director/playbooks/review-decision.md L146: was "2. Run `node
  tools/media-review.mjs --role creative-director --task task.md
  --framework..."; now "2. The step loop runs `tools/media-review.mjs` (you do
  not run it) with your role, the...". Why: scripts are run by the step loop,
  never "run it".
- skills/creative-director/playbooks/rights-clearance.md L22: was "2.
  **Stock.** We add no stock or free-library picture to our work. For a
  client-supplie..."; now "2. **Stock.** We add no stock or free-library
  picture to our work (4sg). A client who o...". Why: no stock; contradiction;
  money goes to the owner.
- skills/creative-director/templates/website-concept.md L5: was "(`LEDGER.md`
  4lj, 4ll): it is written from the signed strategy and brand, before any
  ro..."; now "(`LEDGER.md` 4lj, 4ll): it is written from the client brief and
  the current-site study,...". Why: contradiction.
- skills/creative-director/templates/website-concept.md L60: was "five
  approved; five are needed before the set is shown to the client. Each
  concept"; now "five approved; five are needed before pictures are made. Each
  concept". Why: contradiction (client never sees how work was made;
  concept-pictures 2a).
- skills/creative-director/tools.md L21: was
  "([rights](playbooks/rights-clearance.md)). A program can create, edit and
  export design..."; now "([rights](playbooks/rights-clearance.md)). Canva's
  image generator". Why: contradicts L14 "The agents hold none of these
  programs"; no design-program connection.
- skills/graphic-designer/examples/daleel-banners.md L47: was "the price
  follows at one second."; now "the price follows at 2.5 seconds.". Why:
  contradiction within the page (minor).
- skills/graphic-designer/examples/incident-qahwa.md L38: was "The printer is
  told by the account lead to hold the flyer batches; the designer does no...";
  now "The account lead asks the client to have the printer hold the flyer
  batches; nobody of...". Why: nobody of ours contacts a vendor; contacting
  real people goes to the owner.
- skills/graphic-designer/examples/incident-qahwa.md L9: was "3 roadside
  screens (8-second slots)"; now "3 roadside screen files the client runs
  (8-second slots)". Why: no outdoor adverts as a service (advice only).
- skills/graphic-designer/examples/mazaya-sale-conflicts.md L48: was "offers
  the unchanged signed claim, says the change is a new order, paid first, and
  asks"; now "offers the unchanged signed claim, says the change uses the free
  round if unused and is...". Why: one free round per social piece; no change
  orders.
- skills/graphic-designer/examples/rimal-carousel.md L120: was "- Icons and
  illustrations: crescent line art, source drawn in-house; licence agency
  wor..."; now "- Icons and illustrations: crescent line art, source a picture
  model (Nano Banana 3), c...". Why: code never draws symbols or illustrations.
- skills/graphic-designer/examples/rimal-carousel.md L81: was "6 columns of
  112, gutters 24."; now "6 columns of 136, gutters 24.". Why: internal
  arithmetic fault.
- skills/graphic-designer/examples/rimal-carousel.md L88: was "- Slide 1: green
  field, amber crescent 220 px top right, headline Inter 700 96/105 crea...";
  now "- Slide 1: green field, a cream card with a large "4" (minutes), amber
  crescent 220 px...". Why: contradiction within page (thumb-stop device lost).
- skills/graphic-designer/examples/sahaab-variations.md L48: was "Copy asset
  whose hook is shown: `sah_c0310_img_4x5_en_v1`."; now "Copy asset whose hook
  is shown: `sah_c0311_img_4x5_en_v1`.". Why: contradiction within page.
- skills/graphic-designer/examples/tharwa-data-post.md L111: was "statement in
  the caption is dated and checked by Hessa, managing partner."; now "statement
  in the caption is to be dated and confirmed by Hessa, managing partner
  (open...". Why: never say a person checked something.
- skills/graphic-designer/examples/tharwa-data-post.md L72: was "6 columns of
  160, gutters 20."; now "6 columns of 135, gutters 22.". Why: internal
  arithmetic fault.
- skills/graphic-designer/examples/tharwa-data-post.md L79: was "a bar 960 x 56
  at y = 760, filled 576 px amber (60%)"; now "a bar 920 x 56 at y = 760,
  filled 552 px amber (60%)". Why: 7 words at most on a static ad or post.
- skills/graphic-designer/examples/tharwa-data-post.md L85: was "headline "3 من
  كل 5 عملاء جدد لم يسجلوا بعد" (3 of every 5 new clients had not register...";
  now "headline "3 من 5 عملاء جدد لم يسجلوا" (3 of 5 new clients had not
  registered);". Why: 7 words at most on a static ad or post.
- skills/graphic-designer/frameworks/brand-presence.md L139: was "add a panel
  or use the reversed mark [judgment]."; now "move it to a quiet area or use
  the reversed mark [judgment].". Why: no floating plate behind text over a
  picture.
- skills/graphic-designer/frameworks/design-system-governance.md L36: was "Done
  when a second person makes an on-brand asset from the kit alone."; now "Done
  when a second agent makes an on-brand asset from the kit alone.". Why: no
  person on our side is ever waited for.
- skills/graphic-designer/frameworks/hierarchy.md L30: was "24 px gutters,
  column 112 px."; now "24 px gutters, column 136 px.". Why: internal
  arithmetic fault.
- skills/graphic-designer/frameworks/large-format-and-objects.md L10: was
  "outdoor media and permits are in the out-of-home pack."; now "outdoor media
  and permits are in the out-of-home pack. Outdoor adverts are advice only...".
  Why: no outdoor adverts as a service (advice only).
- skills/graphic-designer/frameworks/large-format-and-objects.md L137: was "-
  Pedestrian poster or shelter: size from 2 to 3 m and allow 15 to 25 words
  [judgment]...."; now "- Pedestrian poster or shelter: size from 2 to 3 m; the
  headline stays at 7 words at mo...". Why: 7 words at most on a static ad or
  post.
- skills/graphic-designer/frameworks/licensing.md L63: was "Treat AI output as
  possibly unprotectable: do not use it for a logo or the core brand a..."; now
  "Treat AI output as possibly unprotectable: tell the client, and claim no
  exclusive owne...". Why: logo symbol is designed by a picture model; "no
  image model touches a logo" is wrong.
- skills/graphic-designer/frameworks/licensing.md L74: was "Content Credentials
  kept; the logo is hand-built, not AI."; now "Content Credentials kept; the
  logo's lettering is made by code.". Why: logo symbol is designed by a picture
  model; "no image model touches a logo" is wrong.
- skills/graphic-designer/frameworks/print.md L106: was "Test on a blank dummy
  cut from the stock: fold it, then turn the pages and read the fol..."; now
  "Check the page order and folios on a folded imposition proof of the files
  before release.". Why: no person on our side is waited for; never say a
  person checked something.
- skills/graphic-designer/frameworks/print.md L208: was "2. Order a physical
  swatch of that film and put it beside the offset or screen master,..."; now
  "2. Have the client order a swatch of that film and compare it with the
  offset or screen...". Why: no person on our side; money goes to the owner.
- skills/graphic-designer/frameworks/responsive-layout.md L92: was "- Figma:
  auto layout,"; now "- Figma (the client's own; we hold no connection): auto
  layout,". Why: no Figma connection.
- skills/graphic-designer/frameworks/responsive-layout.md L98: was "- The
  agent: writes the table and the frames' specification; a builder runs the
  design..."; now "- The agent: writes the table and the frames' specification;
  the site build follows it;". Why: no Figma connection.
- skills/graphic-designer/frameworks/screens-at-distance.md L132: was
  "Photograph the screen from the real distance. If a line cannot be read in
  the photograph,"; now "Ask the client for a photo of the screen from the real
  distance. If a line cannot be re...". Why: no person on our side is waited
  for.
- skills/graphic-designer/frameworks/screens-at-distance.md L45: was "of the
  screen height; confirm the reading distance on site."; now "of the screen
  height; ask the client for the reading distance.". Why: no person on our
  side; nobody of ours visits or meets.
- skills/graphic-designer/frameworks/screens-at-distance.md L85: was "Test with
  two phones before the event."; now "Ask the client to test it with two
  phones.". Why: no person on our side; never say a person checked.
- skills/graphic-designer/frameworks/sector-government.md L41: was "improve it.
  A proposed change goes to the Creative Director, who takes it to the
  entity..."; now "improve it. A proposed change goes to the Creative Director,
  who puts it to the client...". Why: nobody of ours contacts anyone;
  contacting real people goes to the owner.
- skills/graphic-designer/frameworks/sector-luxury.md L68: was "check the file
  under the shop's lighting before printing the run."; now "ask the client to
  view a proof under the shop's lighting before printing the run.". Why: no
  person on our side; nobody of ours visits; never say a person checked.
- skills/graphic-designer/frameworks/text-in-images.md L23: was "4. Text over
  photographs needs a stable backing: a solid or gradient scrim of 40 to
  60%..."; now "4. Text over photographs needs a stable backing: a quiet image
  zone, or a soft gradient...". Why: no person on our side; never say a person
  checked.
- skills/graphic-designer/frameworks/text-in-images.md L47: was "check it on a
  real phone before you call it legible."; now "check it at 360 px preview
  before you call it legible.". Why: no person on our side; never say a person
  checked.
- skills/graphic-designer/frameworks/text-in-images.md L98: was "- Busy
  photograph: gradient scrim, or a solid panel in a brand colour."; now "- Busy
  photograph: gradient scrim, or move the text to a quiet area.". Why: no
  floating plate behind text over a picture.
- skills/graphic-designer/frameworks/tokens.md L46: was "5. Publish to the tool
  the team uses (Figma variables, Canva brand kit and templates, a..."; now "5.
  Publish as files the client can load (a JSON export; Figma or Canva kits are
  the cli...". Why: no Figma connection.
- skills/graphic-designer/frameworks/tokens.md L50: was "Done when a second
  person can"; now "Done when a second agent can". Why: no Figma connection.
- skills/graphic-designer/library/f1/free-tool-route.md L35: was
  "[Canva](tools-canva-depth.md)"; now "[Canva](tools-canva-depth.md), only if
  the client builds them". Why: no Figma connection.
- skills/graphic-designer/library/f1/illustration.md L87: was
  "`playbooks/ai-images.md` and `licensing.md` and say so to the client."; now
  "`playbooks/ai-images.md` and `licensing.md`.". Why: client never sees how
  work was made.
- skills/graphic-designer/library/f1/layout-craft.md L10: was "document, a
  deck, an email, a share image,"; now "document, a deck, a share image,". Why:
  no email or bulk campaign service.
- skills/graphic-designer/library/f1/marjan-pattern-and-mockup.md L29: was "a
  short Node script wrote the star as 16 alternating points and tiled it 3 by 3
  in SVG,..."; now "the star motif is made by an allowed picture model and
  cleaned as a vector; Inkscape ti...". Why: code draws lettering only, never
  symbols, backgrounds or patterns.
- skills/graphic-designer/library/f1/rimal-share-sticker-email.md L63: was "the
  team cut a second hero variant to get under it."; now "a second hero variant
  was cut to get under it.". Why: no staff, no human team claimed.
- skills/graphic-designer/library/f1/tools-figma-depth.md L16: was "developer
  hand-off is `dev-handoff.md`."; now "developer hand-off is `dev-handoff.md`.
  The agents hold no Figma connection: this page...". Why: no Figma connection.
- skills/graphic-designer/library/j10/stand-design.md L20: was "- Ask: stand
  size"; now "- Find in the venue manual and brief, and ask only what is
  missing: stand size". Why: interview is open, no fixed list; never ask what
  can be found.
- skills/graphic-designer/library/m7/brief-to-handin.md L29: was "5. If it goes
  to a store: export per [store screenshots]( store-screenshots.md) and
  run..."; now "5. If it goes to a store (advice only: app-store listings are
  not a service): follow [s...". Why: no app-store listings as a service
  (advice only).
- skills/graphic-designer/library/m7/store-screenshots.md L63: was "- Make an
  Arabic set and an English set; the listing language sets the text,"; now "-
  Make a set in each language the client chose; the listing language sets the
  text,". Why: every order asks the client's language(s); none added.
- skills/graphic-designer/library/m7/store-screenshots.md L6: was "Use when: an
  app, a booking tool or a game needs store listing screenshots."; now "Advice
  only: app-store listings are not a service we sell. Use when: an app, a
  booking...". Why: every order asks the client's language(s); none added.
- skills/graphic-designer/playbooks/art-direction-and-junior-review.md L98: was
  "Creative Director with the examples; staffing, freelancer terms and hiring
  go to the Cr..."; now "Creative Director with the examples. We hire no one; a
  client's own staffing and hiring...". Why: we hire no staff; no person on our
  side is waited for.
- skills/graphic-designer/playbooks/export-handoff.md L24: was "needed (see
  tools): Figma images API, Canva export job, or a sharp or ImageMagick
  batch."; now "needed (see tools): a sharp or ImageMagick batch from the
  source files.". Why: no Figma or ChatGPT connection.
- skills/graphic-designer/playbooks/flows-and-wireframes.md L86: was "table and
  prototype map in the deliverable, and the client's designer builds it. Say
  so..."; now "table and prototype map in the deliverable, and the site build
  follows them.". Why: client never sees how work was made; never refuse, offer
  a way (we build the website).
- skills/graphic-designer/playbooks/present-and-defend-design.md L71: was "Say
  yes to a request that serves the brief, "yes, and here is the cost" to a
  request th..."; now "Say yes to a request that serves the brief, "yes, as a
  new order, and here is what it a...". Why: no change orders, no manual price;
  price is shown before paying.
- skills/graphic-designer/playbooks/press-and-screen-on-site.md L115: was "The
  designer asks the printer for the measured numbers, asks to adjust the press
  curve..."; now "The designer writes the questions; the client asks the
  printer for the measured numbers...". Why: nobody of ours contacts a vendor;
  we send nobody.
- skills/graphic-designer/playbooks/press-and-screen-on-site.md L131: was
  "printer's uncoated characterisation, or a proof made on the job stock), not
  against the..."; now "printer's uncoated characterisation, or a proof made on
  the job stock), not against the...". Why: no concession by any agent;
  contacting real people and spending money go to the owner.
- skills/graphic-designer/playbooks/press-and-screen-on-site.md L136: was
  "stock, the agency re-separates at its own cost, and the managing director
  settles any s..."; now "stock, the agency re-separates the file; any claim on
  the printer is the client's to ma...". Why: no concession by any agent;
  contacting real people and spending money go to the owner.
- skills/graphic-designer/playbooks/release-unsigned-work.md L95: was
  "unchanged signed claim. Price the change as a new order, paid first (4qr).";
  now "unchanged signed claim. The change uses the free round if unused, else
  is a new order,...". Why: no page or agent states a price; no manual price.
- skills/graphic-designer/playbooks/scope-and-estimate-design.md L189: was
  "18.0. If the hours run out, build three posts from the template, not five,
  and say so p..."; now "18.0. If the hours run out, use the buffer; all five
  posts ordered are made (each post...". Why: full price paid for the order; no
  concession or manual change; offer a way.
- skills/graphic-designer/playbooks/scope-and-estimate-design.md L72: was "-
  Phase 3: the extras (animated, print, extra languages)."; now "- Phase 3: the
  extras (animated, print). Every language the client chose is in phase 1...".
  Why: the client's languages: none dropped.
- skills/graphic-designer/playbooks/scope-and-estimate-design.md L75: was
  "number of concepts, file formats, stock cost, printing cost)."; now "number
  of concepts, file formats, printing cost).". Why: no stock photographs or
  stock video.
- skills/graphic-designer/playbooks/template-system.md L30: was "6. Build in
  the client's tool: Canva brand templates with data fields, Figma
  components..."; now "6. For the client's own tool (Canva, Figma or Adobe),
  give the field specification; we...". Why: no Figma connection; never ask for
  a login.
- skills/graphic-designer/tools.md L254: was "Lettering for a title is drawn or
  set by hand and judged as artwork."; now "Lettering for a title is set by
  code and judged as artwork.". Why: no person on our side; code draws
  lettering.
- skills/graphic-designer/tools.md L274: was "- Animated banner or lower third:
  After Effects with a template for editors (see [After..."; now "- Animated
  banner or lower third: hand it to `motion-design` (see Motion templates
  above).". Why: no templates; no hired editors; films only Muse Video 2 /
  Happy Wan.
- skills/graphic-designer/tools.md L88: was "(above 2K only for print or a crop
  that truly needs it, the reason on the job,"; now "(above 2K only for a still
  for print, the reason on the job,". Why: no 4K anywhere except a still for
  print; no upscaling past 1080p.
- skills/logo-designer/examples/hasad-challenge.md L29: was "> Three. For
  10:00, I will prepare the print file so the name is final > in both
  script..."; now "> Three. For 10:00, your logo files carry the name final in
  both > scripts, sized to a...". Why: logo service has no packaging; full
  price before any work.
- skills/logo-designer/examples/hasad-challenge.md L65: was "Plan: draw on the
  module,"; now "Plan, once a new order is paid: draw on the module,". Why:
  full price paid before any concept or work.
- skills/logo-designer/examples/hasad-challenge.md L68: was "220 mm seen from 3
  m. Offered as a new route, a new order paid first."; now "220 mm seen from 3
  m. It is offered to the client as a new route.". Why: full price paid before
  any concept or work.
- skills/logo-designer/examples/tamar-logo-routes.md L69: was "- Chosen: none
  yet."; now "- Recommended: Date and loaf, shown first; it holds in one colour
  and at small sizes, w...". Why: five routes shown with the recommendation
  first (logo SKILL L55, pre-handoff L27).
- skills/logo-designer/frameworks/arabic-latin-matching.md L86: was "so its
  stem went to 11 units."; now "so its stem went to 11.5 units (within 5 per
  cent of the Latin).". Why: pages must not contradict each other (minor).
- skills/logo-designer/library/j6/fees.md L37: was "- A pitch: free pitching is
  a business decision, not a design one; the Creative Directo..."; now "- A
  pitch: no unpaid concept work; the full price is paid before any concept.".
  Why: full price before any concept; nothing to owner but the listed cases.
- skills/logo-designer/library/j6/refresh-or-replace.md L25: was "5. Fashion,
  boredom or a new manager: not a reason; decline. An audit alone is not a
  se..."; now "5. Fashion, boredom or a new manager: advise against a redraw
  and offer a variant; take...". Why: never refuse a client outright, offer a
  way.
- skills/logo-designer/library/j6/refresh-or-replace.md L80: was "decline the
  redraw and say why."; now "say why a redraw loses recognition and offer a
  variant; take the order if they still wa...". Why: never refuse a client
  outright, offer a way.
- skills/logo-designer/library/j6/responsive-families.md L43: was "2. Stacked
  to compact: drop the tagline and the secondary name; keep the symbol and
  one..."; now "2. Stacked to compact: drop the tagline; keep the symbol and
  both names, or the symbol...". Why: languages: none dropped / internal
  contradiction.
- skills/logo-designer/library/j6/run-a-refresh-audit.md L12: was "([refresh or
  replace](refresh-or-replace.md)); refuse reason 5."; now "([refresh or
  replace](refresh-or-replace.md)); for reason 5, advise against and offer
  a...". Why: never refuse a client outright, offer a way.
- skills/logo-designer/library/j6/run-a-refresh-audit.md L27: was "- One
  reason, in one line; reason 5 is never accepted as a brief."; now "- One
  reason, in one line; reason 5 is named to the client with the advice.". Why:
  never refuse a client outright, offer a way.
- skills/logo-designer/library/j6/semiotics.md L43: was "codes for different
  readers; test with the real reader, not the room [judgment]."; now "codes for
  different readers; test with automated readers prompted as that audience,
  not...". Why: no person waited for, contacting real people.
- skills/logo-designer/library/j6/variants-by-background.md L58: was "-
  Photograph grounds: place the mark on a calm area, or on a plain panel; never
  over a..."; now "- Photograph grounds: place the mark on a calm area in the
  white or one-colour variant;...". Why: no floating plate behind text over a
  picture.
- skills/logo-designer/library/j6/variants-by-background.md L83: was "- Panel
  behind a full-colour mark: fits photographs and mid grounds; a crude fix,
  loses..."; now "- White or one-colour variant: fits photographs and mid
  grounds; no floating plate behi...". Why: no floating plate behind text over
  a picture.
- skills/logo-designer/library/j7/mockups.md L35: was "- A free mock-up set
  from a site: read its licence before use; many forbid use in clien..."; now
  "- No downloaded mock-up set: a ready-made scene is a stock picture and a
  template (4sg)...". Why: no stock photographs; designs made for the client.
- skills/logo-designer/library/j7/naming-and-tagline-lockups.md L31: was "7.
  Say it over a phone line: if it needs spelling twice, record that."; now "7.
  The client says it over a phone line (their step): if it needs spelling
  twice, recor...". Why: nobody of ours phones; no person waited for.
- skills/logo-designer/library/j7/playbook-set-type-and-colour.md L21: was
  "Done when the choice states why and what it costs."; now "Done when the
  choice states why and what it takes.". Why: no page or agent states a price
  for our service; client never sees costs.
- skills/logo-designer/library/j7/playbook-set-type-and-colour.md L41: was "-
  The type job is chosen with its cost and its reason."; now "- The type job is
  chosen with its reason.". Why: no page or agent states a price for our
  service; client never sees costs.
- skills/logo-designer/library/m15/identity-history.md L72: was "- One
  precedent, one decision: fits a client meeting;"; now "- One precedent, one
  decision: fits a note to the client;". Why: nobody of ours meets or calls
  anyone.
- skills/logo-designer/library/m15/imagery-direction.md L39: was "picture has a
  variant, a panel or a stop."; now "picture has a variant, a calmer area or a
  stop.". Why: no floating plate behind text over a picture.
- skills/logo-designer/library/m15/imagery-direction.md L69: was "- Stock that
  looks like every competitor; run the field study's look-alike list over
  th..."; now "- A picture set that looks like every competitor; run the field
  study's look-alike list...". Why: no stock photographs or stock video.
- skills/logo-designer/library/m15/imagery-direction.md L82: was "- Grade
  sentence: fits a brand that shoots its own pictures; does not fit one that
  buys..."; now "- Grade sentence: fits a brand that shoots its own pictures;
  we add no stock.". Why: no stock photographs or stock video.
- skills/logo-designer/library/m15/playbook-voice-and-image-rules.md L51: was
  "(the mark gets a panel)."; now "(the mark moves to a calmer area).". Why: no
  floating plate behind text over a picture.
- skills/logo-designer/playbooks/open-the-job.md L24: was "3. Run the brief
  form (brief and routes fields framework). Ask only what the `client-br...";
  now "3. Fill the brief fields (brief and routes fields framework) from the
  `client-brief` an...". Why: interview is open: no fixed list, no scripted
  questions.
- skills/logo-designer/playbooks/release-before-signature.md L95: was "A
  release against a written purchase order: fits a client with a finance
  process; the f..."; now "Full payment comes first (4qs); no purchase order
  stands in for it.". Why: full price paid before any work; only Stripe.
- skills/logo-designer/uae.md L67: was "ask the client's landlord or the
  emirate's authority for the page of the day;"; now "have the client ask their
  landlord or the emirate's authority for the page of the day;". Why: nobody of
  ours contacts real people.

## Read, a reader's point not mended

- skills/business-kit-designer/SKILL.md
- skills/business-kit-designer/owner-terms.md
- skills/creative-director/examples/jazeera-tiles-brief.md
- skills/creative-director/examples/rimal-brand-guidelines.md
- skills/creative-director/frameworks/brand-architecture-naming.md
- skills/creative-director/library/ambition/before-after-ideas.md
- skills/creative-director/library/ambition/direction-self-check.md
- skills/graphic-designer/examples/fujairah-dive-leads.md
- skills/graphic-designer/uae.md
- skills/logo-designer/owner-terms.md

## Clean pages

- skills/business-kit-designer/checklists/review-check.md
- skills/business-kit-designer/examples/instruction-in-a-brief.md
- skills/business-kit-designer/examples/lamsa-printed-error.md
- skills/business-kit-designer/examples/sahaab-profile-and-sheet.md
- skills/business-kit-designer/examples/tharwa-business-kit.md
- skills/business-kit-designer/examples/tharwa-card-and-letterhead.md
- skills/business-kit-designer/frameworks/brochure-library-built-environment.md
- skills/business-kit-designer/frameworks/brochure-library-commerce.md
- skills/business-kit-designer/frameworks/brochure-library-people.md
- skills/business-kit-designer/frameworks/brochure-library-services.md
- skills/business-kit-designer/frameworks/brochure-library.md
- skills/business-kit-designer/frameworks/card-library-commerce.md
- skills/business-kit-designer/frameworks/card-library-studios-and-services.md
- skills/business-kit-designer/frameworks/card-library.md
- skills/business-kit-designer/frameworks/data-charts.md
- skills/business-kit-designer/frameworks/halal-and-municipality-claims.md
- skills/business-kit-designer/frameworks/kit-spec-table.md
- skills/business-kit-designer/frameworks/printed-arabic-bars-check.md
- skills/business-kit-designer/frameworks/profile-core-order.md
- skills/business-kit-designer/frameworks/sector-contracting.md
- skills/business-kit-designer/frameworks/sector-health.md
- skills/business-kit-designer/frameworks/sector-professional-services.md
- skills/business-kit-designer/frameworks/sector-trade.md
- skills/business-kit-designer/frameworks/sign-arithmetic.md
- skills/business-kit-designer/frameworks/studied-cards.md
- skills/business-kit-designer/frameworks/studied-profiles.md
- skills/business-kit-designer/frameworks/what-we-never-state.md
- skills/business-kit-designer/library/f2/imposition.md
- skills/business-kit-designer/library/f2/index.md
- skills/business-kit-designer/library/f2/make-diaries.md
- skills/business-kit-designer/library/f2/make-exhibition-graphics.md
- skills/business-kit-designer/library/f2/make-labels-and-bags.md
- skills/business-kit-designer/library/f2/make-promo-products.md
- skills/business-kit-designer/library/f2/make-uniform-marks.md
- skills/business-kit-designer/library/f2/najma-print-spec.md
- skills/business-kit-designer/library/f2/print-condition-data-sets.md
- skills/business-kit-designer/library/f2/print-processes.md
- skills/business-kit-designer/library/f2/specify-the-print-job.md
- skills/business-kit-designer/library/f2/sustainable-print.md
- skills/business-kit-designer/library/f2/uae-print-vendors.md
- skills/business-kit-designer/library/j3/annual-report-structure.md
- skills/business-kit-designer/library/j3/catalogue-structure.md
- skills/business-kit-designer/library/j3/document-typography.md
- skills/business-kit-designer/library/j3/index.md
- skills/business-kit-designer/library/j3/make-the-document.md
- skills/business-kit-designer/library/j3/make-the-sector-kit.md
- skills/business-kit-designer/library/j3/menu-layout.md
- skills/business-kit-designer/library/j3/sector-government.md
- skills/business-kit-designer/library/j3/sector-real-estate.md
- skills/business-kit-designer/library/j3/sector-retail.md
- skills/business-kit-designer/library/j3/tender-pack.md
- skills/business-kit-designer/library/m7/arabic-in-office-tools.md
- skills/business-kit-designer/library/m7/choosing-process-and-finish-by-item.md
- skills/business-kit-designer/library/m7/digital-business-card.md
- skills/business-kit-designer/library/m7/dtp-tools-and-dielines.md
- skills/business-kit-designer/library/m7/email-client-feature-data-css.md
- skills/business-kit-designer/library/m7/email-client-feature-data-signature.md
- skills/business-kit-designer/library/m7/email-client-feature-data.md
- skills/business-kit-designer/library/m7/email-client-support-tables.md
- skills/business-kit-designer/library/m7/email-signature-clients.md
- skills/business-kit-designer/library/m7/ghostscript-pdfx-switches.md
- skills/business-kit-designer/library/m7/guideline-to-kit.md
- skills/business-kit-designer/library/m7/guideline-to-proof.md
- skills/business-kit-designer/library/m7/index.md
- skills/business-kit-designer/library/m7/office-cloud-fonts.md
- skills/business-kit-designer/library/m7/preflight-profiles.md
- skills/business-kit-designer/library/m7/vcard-property-registry.md
- skills/business-kit-designer/library/m7/word-direction-elements.md
- skills/business-kit-designer/playbooks/deliver-editable-sources.md
- skills/business-kit-designer/playbooks/hand-off-to-print.md
- skills/business-kit-designer/playbooks/handle-a-printed-error.md
- skills/business-kit-designer/playbooks/make-brochures-and-folders.md
- skills/business-kit-designer/playbooks/make-invoice-and-quotation.md
- skills/business-kit-designer/playbooks/make-signage-artwork.md
- skills/business-kit-designer/playbooks/make-the-business-card.md
- skills/business-kit-designer/playbooks/make-the-deck.md
- skills/business-kit-designer/playbooks/make-the-email-signature.md
- skills/business-kit-designer/playbooks/make-the-stamp-artwork.md
- skills/business-kit-designer/playbooks/make-the-stationery.md
- skills/business-kit-designer/playbooks/make-the-vcard-and-qr.md
- skills/business-kit-designer/playbooks/plan-large-format-and-fleet.md
- skills/business-kit-designer/playbooks/plan-the-book-print.md
- skills/business-kit-designer/playbooks/release-before-signature.md
- skills/business-kit-designer/playbooks/run-the-confirm-gate.md
- skills/business-kit-designer/playbooks/set-the-bilingual-editions.md
- skills/business-kit-designer/playbooks/take-changes-after-signoff.md
- skills/business-kit-designer/playbooks/write-the-company-profile.md
- skills/business-kit-designer/sources.md
- skills/business-kit-designer/templates/business-kit.md
- skills/business-kit-designer/templates/review-client-data-sheet.md
- skills/business-kit-designer/templates/review-kit-item-proof.md
- skills/business-kit-designer/uae.md
- skills/creative-director/SKILL.md
- skills/creative-director/ambition-index.md
- skills/creative-director/checklists/cultural-review.md
- skills/creative-director/checklists/pre-handoff.md
- skills/creative-director/checklists/review-agency-recommendation.md
- skills/creative-director/checklists/review-bar.md
- skills/creative-director/checklists/sign-assessments.md
- skills/creative-director/checklists/signoff-review.md
- skills/creative-director/examples/najma-council-record.md
- skills/creative-director/examples/qahwa-hadi-website-concept.md
- skills/creative-director/examples/rimal-review-decision.md
- skills/creative-director/examples/sahaab-creative-direction.md
- skills/creative-director/examples/zahra-concept-cards.md
- skills/creative-director/frameworks/accessibility-evaluation.md
- skills/creative-director/frameworks/ad-format-library-2.md
- skills/creative-director/frameworks/campaign-systems.md
- skills/creative-director/frameworks/cg-render-critique.md
- skills/creative-director/frameworks/concept-routes.md
- skills/creative-director/frameworks/craft-standards-awards.md
- skills/creative-director/frameworks/critique-method.md
- skills/creative-director/frameworks/cultural-sensitivity.md
- skills/creative-director/frameworks/distinctive-assets.md
- skills/creative-director/frameworks/first-time-right.md
- skills/creative-director/frameworks/honest-picture.md
- skills/creative-director/frameworks/idea-evaluation.md
- skills/creative-director/frameworks/imagery-motion.md
- skills/creative-director/frameworks/logo-identity.md
- skills/creative-director/frameworks/long-and-short.md
- skills/creative-director/frameworks/minimum-line-widths.md
- skills/creative-director/frameworks/ownable-idea-and-hero-story.md
- skills/creative-director/frameworks/platform-native-creative.md
- skills/creative-director/frameworks/pre-testing.md
- skills/creative-director/frameworks/production-budgets.md
- skills/creative-director/frameworks/production-quotes.md
- skills/creative-director/frameworks/ramadan-image.md
- skills/creative-director/frameworks/ramadan-phases.md
- skills/creative-director/frameworks/ramadan-sound.md
- skills/creative-director/frameworks/reference-analysis.md
- skills/creative-director/frameworks/render-plan-review.md
- skills/creative-director/frameworks/sector-government.md
- skills/creative-director/frameworks/sector-hospitality.md
- skills/creative-director/frameworks/sector-technology.md
- skills/creative-director/frameworks/short-form-loudness.md
- skills/creative-director/frameworks/single-minded-proposition.md
- skills/creative-director/frameworks/story-structures.md
- skills/creative-director/frameworks/web-hero-direction.md
- skills/creative-director/library/ambition/how-the-best-direct.md
- skills/creative-director/library/ambition/index.md
- skills/creative-director/library/ambition/make-big-then-check.md
- skills/creative-director/library/j1/effectiveness-case.md
- skills/creative-director/library/j1/index.md
- skills/creative-director/library/j1/motion-direction.md
- skills/creative-director/library/j1/packaging-direction.md
- skills/creative-director/library/j1/photo-direction.md
- skills/creative-director/library/j1/positioning-and-platform.md
- skills/creative-director/library/j1/retail-environment-direction.md
- skills/creative-director/library/j1/sonic-direction.md
- skills/creative-director/library/j9/choosing.md
- skills/creative-director/library/j9/creative-ethics.md
- skills/creative-director/library/j9/creative-technology.md
- skills/creative-director/library/j9/dynamic-creative.md
- skills/creative-director/library/j9/email-web-app-direction.md
- skills/creative-director/library/j9/experiential-ideas.md
- skills/creative-director/library/j9/green-claims.md
- skills/creative-director/library/j9/hiring-and-culture.md
- skills/creative-director/library/j9/index.md
- skills/creative-director/library/j9/media-neutral-ideation.md
- skills/creative-director/library/j9/ooh-cinema-direction.md
- skills/creative-director/library/j9/representation.md
- skills/creative-director/library/j9/sector-codes-health-finance.md
- skills/creative-director/library/j9/sector-codes-property-auto.md
- skills/creative-director/library/j9/sector-codes-retail.md
- skills/creative-director/library/j9/studio-capacity.md
- skills/creative-director/library/j9/uae-season-codes.md
- skills/creative-director/library/m15/asset-libraries-and-ai.md
- skills/creative-director/library/m15/index.md
- skills/creative-director/library/m15/playbook-line-review.md
- skills/creative-director/library/m15/playbook-route-for-brief.md
- skills/creative-director/library/m15/playbook-tools-and-asset-record.md
- skills/creative-director/library/m15/review-and-annotation.md
- skills/creative-director/library/m15/route-choice.md
- skills/creative-director/playbooks/brand-guidelines.md
- skills/creative-director/playbooks/brand-voice-messaging.md
- skills/creative-director/playbooks/brief-a-creator.md
- skills/creative-director/playbooks/consistency-governance.md
- skills/creative-director/playbooks/creative-crisis.md
- skills/creative-director/playbooks/creative-direction.md
- skills/creative-director/playbooks/creative-testing.md
- skills/creative-director/playbooks/meeting-creative-review.md
- skills/creative-director/playbooks/meeting-ideas.md
- skills/creative-director/playbooks/ramadan-and-eid-creative.md
- skills/creative-director/playbooks/strategy-brand-review.md
- skills/creative-director/playbooks/the-ambition-bar.md
- skills/creative-director/playbooks/website-concept-pictures.md
- skills/creative-director/review-kits.md
- skills/creative-director/sources.md
- skills/creative-director/templates/brand-guidelines.md
- skills/creative-director/templates/concept-cards.md
- skills/creative-director/templates/council-record.md
- skills/creative-director/templates/creative-brief.md
- skills/creative-director/templates/creative-direction.md
- skills/creative-director/templates/review-decision.md
- skills/creative-director/uae.md
- skills/graphic-designer/SKILL.md
- skills/graphic-designer/checklists/pre-handoff.md
- skills/graphic-designer/checklists/review-check.md
- skills/graphic-designer/examples/arabic-price-poster.md
- skills/graphic-designer/examples/assessment-design-tharwa.md
- skills/graphic-designer/examples/brochure-24-page.md
- skills/graphic-designer/examples/najma-website-design.md
- skills/graphic-designer/examples/tea-tin-barcode.md
- skills/graphic-designer/f1-index.md
- skills/graphic-designer/frameworks/accessibility.md
- skills/graphic-designer/frameworks/arabic-in-motion.md
- skills/graphic-designer/frameworks/arabic-lettering-systems.md
- skills/graphic-designer/frameworks/arabic-type.md
- skills/graphic-designer/frameworks/callouts-comparisons.md
- skills/graphic-designer/frameworks/colour.md
- skills/graphic-designer/frameworks/consent-and-disclosure-design.md
- skills/graphic-designer/frameworks/covers-thumbnails.md
- skills/graphic-designer/frameworks/cro-aware-layout.md
- skills/graphic-designer/frameworks/cutouts-and-masters.md
- skills/graphic-designer/frameworks/data-charts.md
- skills/graphic-designer/frameworks/dev-handoff.md
- skills/graphic-designer/frameworks/font-governance.md
- skills/graphic-designer/frameworks/formats.md
- skills/graphic-designer/frameworks/front-end-literacy.md
- skills/graphic-designer/frameworks/make-then-filter.md
- skills/graphic-designer/frameworks/micro-interaction.md
- skills/graphic-designer/frameworks/naming.md
- skills/graphic-designer/frameworks/packaging-and-finishing.md
- skills/graphic-designer/frameworks/photo-release.md
- skills/graphic-designer/frameworks/photo.md
- skills/graphic-designer/frameworks/print-review.md
- skills/graphic-designer/frameworks/product-interface.md
- skills/graphic-designer/frameworks/register.md
- skills/graphic-designer/frameworks/sector-fmcg.md
- skills/graphic-designer/frameworks/sector-hospitality.md
- skills/graphic-designer/frameworks/small-screen.md
- skills/graphic-designer/frameworks/stock-look.md
- skills/graphic-designer/frameworks/studied-cards.md
- skills/graphic-designer/frameworks/studied-profiles.md
- skills/graphic-designer/frameworks/studied-social.md
- skills/graphic-designer/frameworks/type.md
- skills/graphic-designer/frameworks/ux-writing-and-hierarchy.md
- skills/graphic-designer/frameworks/variations.md
- skills/graphic-designer/frameworks/visual-language.md
- skills/graphic-designer/frameworks/wcag-22-design.md
- skills/graphic-designer/library/d13/index.md
- skills/graphic-designer/library/d13/print-inks-and-pdfx.md
- skills/graphic-designer/library/d39/adobe-express-depth.md
- skills/graphic-designer/library/d39/after-effects-depth.md
- skills/graphic-designer/library/d39/index.md
- skills/graphic-designer/library/d78/index.md
- skills/graphic-designer/library/d78/vendor-reads.md
- skills/graphic-designer/library/f1/daleel-free-tool-brochure.md
- skills/graphic-designer/library/f1/density-and-rhythm.md
- skills/graphic-designer/library/f1/email-design.md
- skills/graphic-designer/library/f1/geometric-pattern.md
- skills/graphic-designer/library/f1/grids.md
- skills/graphic-designer/library/f1/iconography.md
- skills/graphic-designer/library/f1/image-craft.md
- skills/graphic-designer/library/f1/index.md
- skills/graphic-designer/library/f1/long-documents.md
- skills/graphic-designer/library/f1/mockups.md
- skills/graphic-designer/library/f1/photo-direction.md
- skills/graphic-designer/library/f1/retouching.md
- skills/graphic-designer/library/f1/sahaab-retouch-and-icons.md
- skills/graphic-designer/library/f1/share-image-matrix.md
- skills/graphic-designer/library/f1/slide-design.md
- skills/graphic-designer/library/f1/stickers.md
- skills/graphic-designer/library/f1/tools-canva-depth.md
- skills/graphic-designer/library/f1/tools-fontforge.md
- skills/graphic-designer/library/f1/tools-inkscape.md
- skills/graphic-designer/library/f1/tools-krita-gimp.md
- skills/graphic-designer/library/f1/tools-scribus.md
- skills/graphic-designer/library/j10/design-ethics.md
- skills/graphic-designer/library/j10/index.md
- skills/graphic-designer/library/j10/lettering-method.md
- skills/graphic-designer/library/j10/marsa-pack-proof-and-lettering.md
- skills/graphic-designer/library/j10/print-and-site-to-handoff.md
- skills/graphic-designer/library/j10/print-vendor-and-proofs.md
- skills/graphic-designer/library/j10/seasonal-visual-codes.md
- skills/graphic-designer/library/j10/waha-clinic-wayfinding.md
- skills/graphic-designer/library/j10/wayfinding.md
- skills/graphic-designer/library/j10/wide-gamut.md
- skills/graphic-designer/library/m7/adobe-affinity-and-image-tools.md
- skills/graphic-designer/library/m7/brand-guidelines-authoring.md
- skills/graphic-designer/library/m7/choosing-format-medium-finish.md
- skills/graphic-designer/library/m7/choosing-image-source.md
- skills/graphic-designer/library/m7/composition-and-proportion.md
- skills/graphic-designer/library/m7/index.md
- skills/graphic-designer/library/m7/uae-print-and-sign-market.md
- skills/graphic-designer/library/m7/variable-fonts.md
- skills/graphic-designer/playbooks/ai-images.md
- skills/graphic-designer/playbooks/assess-new-client.md
- skills/graphic-designer/playbooks/banners.md
- skills/graphic-designer/playbooks/bilingual.md
- skills/graphic-designer/playbooks/build-a-modular-kit.md
- skills/graphic-designer/playbooks/deliver-and-check-a-video.md
- skills/graphic-designer/playbooks/image-prompts-after-intake.md
- skills/graphic-designer/playbooks/incident-response.md
- skills/graphic-designer/playbooks/logo-identity.md
- skills/graphic-designer/playbooks/paid-ads.md
- skills/graphic-designer/playbooks/piece-with-pages.md
- skills/graphic-designer/playbooks/plan-a-media-piece.md
- skills/graphic-designer/playbooks/prepare-print-files.md
- skills/graphic-designer/playbooks/self-check.md
- skills/graphic-designer/playbooks/shot-list-per-frame.md
- skills/graphic-designer/playbooks/small-printed-piece.md
- skills/graphic-designer/playbooks/social-carousel.md
- skills/graphic-designer/playbooks/usability-check.md
- skills/graphic-designer/playbooks/web-brand-assets-and-icons.md
- skills/graphic-designer/playbooks/web-visuals.md
- skills/graphic-designer/sources.md
- skills/graphic-designer/templates/assessment-design.md
- skills/graphic-designer/templates/design-deliverable.md
- skills/graphic-designer/templates/website-design.md
- skills/logo-designer/SKILL.md
- skills/logo-designer/checklists/pre-handoff.md
- skills/logo-designer/checklists/review-check.md
- skills/logo-designer/examples/rimal-logo-routes.md
- skills/logo-designer/examples/tamar-logo-brief.md
- skills/logo-designer/examples/tharwa-logo-routes.md
- skills/logo-designer/frameworks/app-icon-spec.md
- skills/logo-designer/frameworks/arabic-calligraphic-styles.md
- skills/logo-designer/frameworks/arabic-latin-pairing.md
- skills/logo-designer/frameworks/arabic-lettering.md
- skills/logo-designer/frameworks/beyond-the-literal.md
- skills/logo-designer/frameworks/bilingual-lockup-small.md
- skills/logo-designer/frameworks/brand-architecture.md
- skills/logo-designer/frameworks/brief-and-routes-fields.md
- skills/logo-designer/frameworks/check-plan.md
- skills/logo-designer/frameworks/colour-and-print.md
- skills/logo-designer/frameworks/construction-and-grids.md
- skills/logo-designer/frameworks/earlier-marks-and-missed-sightings.md
- skills/logo-designer/frameworks/file-matrix.md
- skills/logo-designer/frameworks/judging-a-mark.md
- skills/logo-designer/frameworks/lettering-and-letterforms.md
- skills/logo-designer/frameworks/logo-system.md
- skills/logo-designer/frameworks/marks-for-making.md
- skills/logo-designer/frameworks/marks-that-scale.md
- skills/logo-designer/frameworks/monograms.md
- skills/logo-designer/frameworks/motion-hand-off.md
- skills/logo-designer/frameworks/optical-correction.md
- skills/logo-designer/frameworks/revision-rules.md
- skills/logo-designer/frameworks/rights-and-fonts.md
- skills/logo-designer/frameworks/stakeholders-and-sponsors.md
- skills/logo-designer/frameworks/trade-mark-hand-over.md
- skills/logo-designer/frameworks/what-the-library-teaches.md
- skills/logo-designer/library/j6/brand-elements.md
- skills/logo-designer/library/j6/build-a-responsive-family.md
- skills/logo-designer/library/j6/case-studies.md
- skills/logo-designer/library/j6/choose-and-sketch-routes.md
- skills/logo-designer/library/j6/co-brand-marks.md
- skills/logo-designer/library/j6/index.md
- skills/logo-designer/library/j6/mark-types.md
- skills/logo-designer/library/j6/mascots.md
- skills/logo-designer/library/j6/positioning-for-designers.md
- skills/logo-designer/library/j6/sketching-method.md
- skills/logo-designer/library/j7/ai-marks.md
- skills/logo-designer/library/j7/colour-meaning.md
- skills/logo-designer/library/j7/cultural-review.md
- skills/logo-designer/library/j7/custom-typeface.md
- skills/logo-designer/library/j7/index.md
- skills/logo-designer/library/j7/playbook-apply-the-mark.md
- skills/logo-designer/library/j7/playbook-screen-the-mark.md
- skills/logo-designer/library/j7/signage-and-livery.md
- skills/logo-designer/library/j7/sonic-logo.md
- skills/logo-designer/library/j7/tools-open-vector.md
- skills/logo-designer/library/j7/trade-mark-search.md
- skills/logo-designer/library/m15/editable-masters-and-tools.md
- skills/logo-designer/library/m15/gulf-identity-cases.md
- skills/logo-designer/library/m15/index.md
- skills/logo-designer/library/m15/playbook-edit-ready-master.md
- skills/logo-designer/library/m15/verbal-identity.md
- skills/logo-designer/playbooks/accept-and-build.md
- skills/logo-designer/playbooks/build-the-routes.md
- skills/logo-designer/playbooks/hand-over.md
- skills/logo-designer/playbooks/logo-method.md
- skills/logo-designer/playbooks/present-the-routes.md
- skills/logo-designer/playbooks/read-the-field.md
- skills/logo-designer/playbooks/run-the-revision-rounds.md
- skills/logo-designer/playbooks/short-guidelines.md
- skills/logo-designer/playbooks/size-test-sheet.md
- skills/logo-designer/playbooks/when-a-mark-is-challenged.md
- skills/logo-designer/playbooks/when-a-step-fails.md
- skills/logo-designer/playbooks/write-the-concepts.md
- skills/logo-designer/sources.md
- skills/logo-designer/templates/logo-brief.md
- skills/logo-designer/templates/logo-routes.md
- skills/logo-designer/templates/review-logo-test-sheet.md
- skills/logo-designer/tools.md

## Fresh read after the lead's rulings

Three fresh readers read the 124 changed pages whole. Two faults were
planted in the scratch copy and both were found. Their points were
judged and mended on 33 pages. Left for the lead:
`creative-director/frameworks/handling-client-notes.md` says new pages
and extra languages are inside the order, beside its own line that a
wider scope is a new order.
