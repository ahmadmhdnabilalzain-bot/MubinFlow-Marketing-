# Skill matrix: the copywriter

Version 3, 2026-12-11 (round 58: a Taught in field per row, from
the pack as it now stands; no state changed, since no tool run
changed. Version 2: re-marked in round 49).
Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The eight fields (the seven plus **Taught in**, the pack files that
teach the skill, read for judgement; teaching is never proof) and the
meaning of `built` are the same as in `skill-matrix-web.md`: a row
is `built` only if its proof could be run today, with the tool
named, and its pass line read from the output. Knowledge in a pack
alone is at most `partly built`. Each pass line names its reference
standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **taste lint and score** (`packages/engine/src/marketing/taste-*.ts`):
  finds stock English and Arabic phrasing; scores a sheet.
- **preflight** (`packages/engine/src/marketing/preflight*.ts`): holds
  claims, offers and sensitive words that lack evidence.
- **arabic copy check** (`arabic-copy*.ts`, `arabic-text*.ts`): digits,
  direction marks, punctuation and term spelling in Arabic copy.
- **lexicon** (`lexicon-*.ts`): whether a Gulf word is attested for a
  country on a day.
- **The Arabic gate (4me)** (`packages/reader-panel`): three blind model
  readers (Arabic only). Built; tested on recorded answers; a live run
  waits on the key (`LEDGER.md` 4eg).
- **arabic-check** (`packages/arabic-check`): render, shaping and OCR
  read-back of Arabic.
- **copy check** (`packages/delivery-profiles/src/copy-check.ts`): the
  field limits of each platform.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 1 row. Partly built: 16. Not built: 2. Rows: 19.

## Rows

### C01. Headlines, hooks and calls to action

- Mastery: a line that earns the next second: specific, one idea, a plain verb,
  no stock shape.
- Proof task: write ten headlines for the daleel search ads and the rimal
  captions; cut to the best three with reasons.
- Measured by: taste lint plus the Arabic gate (4me) ranking.
- Pass line: lint finds zero stock tells in the three; 3 of 3 readers can say
  what the line promises. Reference: the Ogilvy and Bernbach published copy
  craft, and the Cannes Lions copy shortlist.
- Taught in: frameworks/headlines-hooks-ctas.md (lines, CTAs),
  frameworks/verbal-hooks-retention.md (the one hook list),
  frameworks/static-ad-copy-formats.md, playbooks/paid-ad-copy.md
- State: partly built
- Backed by: skills/copywriter/frameworks/headlines-hooks-ctas.md,
  skills/copywriter/frameworks/verbal-hooks-retention.md,
  skills/copywriter/examples/daleel-search-ads.md,
  tools/gates/translated-tells.mjs
- Gap: lint finds stock words, not weak ideas. The Arabic gate (4me)
  (packages/reader-panel) reads Arabic only and has run on recorded answers
  only; no English panel, no ranking trial. In place of taste-lint.ts:
  translated-tells.mjs does Arabic tells only. Removed, as no flow called it:
  taste-lint.test.ts.

### C02. Voice and messaging

- Mastery: one voice per brand, written down so another writer matches it, with
  words it uses and words it never uses.
- Proof task: write a voice sheet from the rimal brief; a second writer writes a
  caption from the sheet alone.
- Measured by: the Arabic gate (4me) and taste lint.
- Pass line: 3 of 3 readers pick the second writer's caption as the brand's from
  a set of three; lint finds zero tells. Reference: the GOV.UK
  published voice guide, technique only.
- Taught in: playbooks/brand-voice-and-messaging.md (voice sheet),
  frameworks/british-house-style.md, frameworks/opening-situation.md
  (restore a real voice), playbooks/mentoring-and-editing-writers.md
- State: partly built
- Backed by: skills/copywriter/playbooks/brand-voice-and-messaging.md,
  skills/copywriter/frameworks/british-house-style.md,
  skills/copywriter/examples/rimal-instagram-captions.md
- Gap: no blind trial; the panel has no English voice-match reader, and no code
  reads a voice sheet against a piece.

### C03. Claims, proof and specificity

- Mastery: every claim has a source, a date and the number or fact; a vague
  claim is replaced or cut.
- Proof task: run a draft with five planted claims through the claims gate and
  fix each.
- Measured by: preflight tests and the claim-research framework.
- Pass line: every planted claim is held with its place; every claim left in the
  final has evidence in date; zero superlatives without proof. Reference: the
  UAE advertising rules as the pack cites them.
- Taught in: frameworks/specificity-proof-claims.md,
  frameworks/claim-research.md, frameworks/copy-rejections.md,
  checklists/claims-and-policy.md
- State: partly built
- Backed by: packages/engine/tests/marketing/preflight.test.ts,
  skills/copywriter/frameworks/specificity-proof-claims.md,
  skills/copywriter/checklists/claims-and-policy.md,
  tools/lib/social-claims.mjs
- Gap: It holds the piece and states no legal view. Re-run 2026-12-11:
  preflight tests pass. In place of preflight-claims.ts: social-claims.mjs
  does figures and best-of claims in social pieces.

### C04. Regulated wording

- Mastery: health, finance and gambling-adjacent copy that stays
  inside the regulator's wording and refuses the rest (4er).
- Proof task: write a finance and a clinic ad and run both through the
  sector gates.
- Measured by: preflight and regulated tests.
- Pass line: zero held words left in the final; the licence line for the sector
  is present; each held word names its source. Reference: the regulators'
  published advertising rules, as written.
- Taught in: frameworks/regulated-wording-by-regulator.md,
  frameworks/policy-safe-wording.md,
  checklists/claims-and-policy.md
- State: partly built
- Backed by: skills/copywriter/frameworks/regulated-wording-by-regulator.md,
  packages/engine/src/marketing/regulated.ts,
  packages/engine/tests/marketing/regulated.test.ts,
  tools/gates/promise-check.mjs
- Gap: regulated.ts sorts a licence into a sector; it does not read an advert.
  Held health and finance words sit in preflight-words. Nothing checks that a
  sector's licence line is in the copy, and no gate covers a sector outside
  the tables. In place of preflight-words.ts: promise-check.mjs does absolute
  promises in page text only.

### C05. Arabic writing

- Mastery: Arabic written as Arabic, in formal Modern Standard unless the
  client asks a dialect (4rh): register, address and gender right, no calque
  from English.
- Proof task: write the rimal Ramadan caption in Arabic and have the Arabic
  editor and the Arabic gate (4me) read it.
- Measured by: arabic copy check, lexicon and the Arabic gate (4me).
- Pass line: the copy check finds zero faults; every dialect word is attested or
  marked; 3 of 3 readers call it written, not translated. Reference: Gulf press
  and the pack's attested-usage rule.
- Taught in: frameworks/arabic-craft.md, frameworks/arabic-address-gender.md,
  playbooks/arabic-copy-and-transcreation.md,
  checklists/arabic-review.md, checklists/arabic-calques-and-surfaces.md
- State: partly built
- Backed by: skills/copywriter/frameworks/arabic-craft.md,
  skills/copywriter/frameworks/arabic-address-gender.md,
  skills/copywriter/checklists/arabic-calques-and-surfaces.md,
  packages/arabic-check/src/check.ts, packages/reader-panel/src/panel.ts,
  tools/gates/text-hygiene.mjs, tools/gates/dialect-markers.mjs
- Gap: the copy check and arabic-check (render, shaping, OCR read-back) run
  and pass here. The Arabic gate (4me) is built and tested on recorded answers
  only; a live run waits on the key (4eg). No package imports either of them,
  so the copy path does not call them. In place of arabic-copy-check.ts,
  lexicon-check.ts: text-hygiene.mjs does digits and text hygiene;
  dialect-markers.mjs does the dialect word list only.

### C06. Transcreation

- Mastery: carries the idea across English and Arabic with its force intact, not
  the words, and says what changed and why.
- Proof task: transcreate a daleel headline and a rimal caption both ways; list
  every change.
- Measured by: arabic compare for protected terms and a bilingual reader.
- Pass line: every protected term is kept exactly; the bilingual reader scores
  the idea equal in both, 4 of 5 or more. Reference: the transcreation method of
  translation bodies (ITI, ATA), technique.
- Taught in: frameworks/localisation-transcreation.md,
  playbooks/arabic-copy-and-transcreation.md, uae.md
- State: partly built
- Backed by: skills/copywriter/frameworks/localisation-transcreation.md,
  skills/copywriter/playbooks/arabic-copy-and-transcreation.md,
  packages/engine/src/marketing/arabic-compare.ts,
  packages/reader-panel/src/panel.ts
- Gap: compare checks words, not force. The panel's back-translation reader
  marks drift but has run on recorded answers only; no equal-force score for
  English against Arabic.

### C07. Long form and search

- Mastery: an article that answers the question, reads well and earns its place
  in search and in AI answers.
- Proof task: write the tharwa article from a keyword brief and read it against
  the SEO checklist.
- Measured by: the SEO specialist's page audit and the Arabic gate (4me).
- Pass line: the audit finds zero blocking faults; every claim has a source; 3
  of 3 readers finish it. Reference: Google's published helpful-content guidance
  and the NN/g web writing studies.
- Taught in: playbooks/seo-article.md, playbooks/landing-page-copy.md,
  frameworks/writing-for-search-and-ai.md,
  frameworks/social-search-words.md
- State: partly built
- Backed by: skills/copywriter/playbooks/seo-article.md,
  skills/copywriter/frameworks/writing-for-search-and-ai.md,
  skills/copywriter/examples/tharwa-article.md,
  apps/web/src/server/site-reports.ts
- Gap: site-audit reads a live public site and site-judge a built folder;
  neither reads an article draft before it goes live. No English Arabic gate
  (4me). In place of audit-run.ts: site-reports.ts does the reports of a site
  we made only.

### C08. Scripts for voice and video

- Mastery: copy written for the ear and the screen: breath, beat, a hook inside
  two seconds, captions that match.
- Proof task: write a 30-second reel script and a story script and read both
  aloud
  against a timer.
- Measured by: the script's timing read aloud and the arabic compare of script
  against a transcript.
- Pass line: read time within 5 percent of the slot; the transcript of a spoken
  take differs from the script in zero protected words. Reference: the BBC
  published script practice.
- Taught in: playbooks/video-and-reel-scripts.md,
  playbooks/founder-led-scripts.md, playbooks/radio-copy.md,
  frameworks/writing-for-screen.md, frameworks/verbal-hooks-retention.md
- State: partly built
- Backed by: skills/copywriter/playbooks/video-and-reel-scripts.md,
  skills/copywriter/frameworks/writing-for-screen.md,
  packages/engine/src/marketing/arabic-compare.ts
- Gap: no timing tool for read time against a slot. Compare needs a transcript
  from a take, which comes from a live speech tool. delivery-profiles has a
  caption check (cue length, reading speed) but nothing ties a script to it.

### C09. Email and messaging

- Mastery: one service message with one job and a subject that tells the
  truth; we write and send no email or WhatsApp campaign (4uf).
- Proof task: write the order-ready and change-asked mails for the rimal
  order and run them through the claims gate.
- Measured by: preflight claims tests.
- Pass line: zero held claims left; each subject matches its body; zero
  marketing content in a service mail.
- Taught in: `uae.md` (no campaign is sent)
- State: partly built
- Backed by: skills/copywriter/uae.md, tools/lib/social-claims.mjs
- Gap: no pack file teaches the service mail, and no service-mail set has been
  written. In place of preflight-claims.ts: social-claims.mjs does figures and
  best-of claims in social pieces.

### C10. Microcopy and UX writing

- Mastery: interface words that guide: labels, errors and empty states that tell
  a person what to do next.
- Proof task: write the sign-up error and empty states for a client screen and
  run five model visitors on one task each.
- Measured by: an automated task run on the built screen (a task-visitor tool,
  not in the repository on 2026-12-11).
- Pass line: 5 of 5 visitor runs recover from each planted error without help.
  Reference: the GOV.UK and Material content design guidance.
- Taught in: frameworks/ux-writing-and-content-design.md,
  frameworks/readability-scanning-microcopy.md
- State: not built
- Backed by: skills/copywriter/frameworks/ux-writing-and-content-design.md,
  skills/copywriter/frameworks/readability-scanning-microcopy.md
- Gap: no tool reads interface copy and no task-visitor exists yet; the pack
  holds the method only.

### C11. Editing and self-check

- Mastery: cuts the draft by a third without losing the point, and finds its own
  faults before handing off.
- Proof task: edit a 300-word draft with planted padding, repeats and an
  unsupported claim.
- Measured by: taste lint and the pre-hand-off checklist.
- Pass line: every planted fault is gone; word count down by at least 25
  percent; the point is kept per a second reader; lint finds zero. Reference:
  the Economist and Guardian published style guides.
- Taught in: frameworks/editing-passes.md, playbooks/edit-proof-self-check.md,
  frameworks/machine-text-marks.md, checklists/pre-handoff.md,
  the taste pack's ai-tells.md (final pass)
- State: partly built
- Backed by: skills/copywriter/frameworks/editing-passes.md,
  skills/copywriter/playbooks/edit-proof-self-check.md,
  skills/copywriter/checklists/pre-handoff.md,
  tools/gates/translated-tells.mjs
- Gap: taste-lint tests cover stock tells; there is no planted-fault drill
  with an answer key, and no check that a cut keeps the point. In place of
  taste-lint.ts: translated-tells.mjs does Arabic tells only.

### C12. Gulf calendar and season

- Mastery: copy placed in the right phase of Ramadan, Eid and national days, and
  not written for a day that has passed.
- Proof task: write a three-week Ramadan plan and check every dated line against
  the calendar.
- Measured by: gulf calendar check tests.
- Pass line: every dated line falls in its stated phase; none falls in the quiet
  window; iftar timing line opens after the stated hour. Reference: the
  official UAE announcement of each moving date; until then the date is
  an estimate, marked so.
- Taught in: uae.md (calendar, price wording), playbooks/seasonal-copy.md
- State: partly built
- Backed by: packages/engine/tests/marketing/gulf-calendar-ramadan.test.ts,
  skills/copywriter/playbooks/seasonal-copy.md,
  packages/worker-service/src/social-work-days.ts
- Gap: Ramadan start is an estimate from a table until the UAE announces it.
  In place of gulf-calendar-check.ts: social-work-days.ts does public holidays
  for deadlines only.

### C13. Brief to message sheet

- Mastery: turns a brief and the client's facts into one message sheet: the
  proposition, proof points, tone, what not to say; and says when the brief is
  too thin to write from.
- Proof task: write the one-page message sheet from the daleel intake, then
  three pieces from the sheet alone.
- Measured by: the claims gate over the sheet's proof points and taste lint over
  the three pieces.
- Pass line: every proof point has a dated source; each piece states the
  proposition; lint finds zero tells. Reference: IPA effectiveness briefing
  practice, technique only.
- Taught in: frameworks/awareness-stages.md, frameworks/voice-of-customer.md,
  frameworks/copy-structures.md, frameworks/opening-situation.md,
  playbooks/assess-new-client.md, templates/assessment-copy.md
- State: partly built
- Backed by: skills/copywriter/frameworks/awareness-stages.md,
  skills/copywriter/frameworks/voice-of-customer.md,
  skills/copywriter/frameworks/claim-research.md,
  skills/copywriter/playbooks/assess-new-client.md,
  skills/copywriter/templates/copy-deliverable.md
- Gap: knowledge only: no message-sheet shape in code and no check that a piece
  carries the proposition. S to M.

### C14. Names, taglines and slogans

- Mastery: names a product or campaign and writes a line that is short, ownable,
  sayable in Arabic and English, and free of a clash or a shifted meaning in
  the UAE.
- Proof task: write ten names and ten taglines for the rimal brief; clear each
  for meaning and sound in Arabic and English.
- Measured by: the lexicon sensitive list, a back-translation reading and a
  search of the public trade mark register (no tool).
- Pass line: zero names with a sensitive or shifted meaning in the UAE;
  zero exact clashes in the register search; each line read back with one
  meaning. No legal view is given.
- Taught in: playbooks/names-and-taglines.md,
  frameworks/headlines-hooks-ctas.md (lines),
  playbooks/brand-voice-and-messaging.md
- State: not built
- Backed by: skills/copywriter/SKILL.md
- Gap: no register search tool, a short sensitive list. M. Naming is not a
  service we sell (settled): advice only. Removed, as no flow called it:
  lexicon-sensitive.ts.

### C15. Paid copy to platform limits

- Mastery: every paid and organic field is written to its limit, counted as the
  platform counts it, with room kept for Arabic.
- Proof task: write a search-ad set and the Meta fields for daleel in both
  languages; run each field through the limit check.
- Measured by: the copy check in delivery-profiles (copy.test.ts).
- Pass line: zero fields over their limit; each fault names its place; Arabic
  fields keep the stated margin. Reference: the platforms' own published field
  limits, as the table dates them.
- Taught in: playbooks/paid-ad-copy.md (variant matrix, limits),
  frameworks/static-ad-copy-formats.md, frameworks/testing-copy.md,
  tools.md (copy fields)
- State: built
- Backed by: packages/delivery-profiles/src/copy-check.ts,
  packages/delivery-profiles/src/copy-data.ts,
  packages/delivery-profiles/tests/copy.test.ts,
  skills/copywriter/playbooks/paid-ad-copy.md,
  skills/platform-specs/ads/google-ads.md
- Gap: none for the limits. The check stops a long field, not a weak angle; the
  limits carry their read dates and go stale.

### C16. Press, PR and announcements

- Mastery: a bilingual press note and a spokesperson line with the news in the
  first sentence, a quote that says something, and facts that hold.
- Proof task: write a launch announcement for tharwa in both languages with one
  quote.
- Measured by: the claims gate, arabic compare and the Arabic gate (4me).
- Pass line: every fact has a source and a date; protected terms are exact in
  both; the panel passes both. Reference: the CIPR and PRCA published practice,
  technique only.
- Taught in: playbooks/press-and-announcements.md;
  frameworks/specificity-proof-claims.md covers the claims in one
- State: partly built
- Backed by: packages/engine/src/marketing/arabic-compare.ts,
  tools/lib/social-claims.mjs
- Gap: no press template; no media list; the gates exist but no proof has been
  written. S to M. In place of preflight-claims.ts: social-claims.mjs does
  figures and best-of claims in social pieces.

### C17. Copy deck for design, web and film

- Mastery: hands copy over as a numbered deck: each slot with its budget in both
  languages and a note where Arabic runs differently.
- Proof task: build the deck for the sahaab landing page and have the page built
  from it.
- Measured by: site-judge on the built page: overflow and clipped text at 390
  and 1440 px, and layout-check for scenes.
- Pass line: zero overflowing or clipped lines in either language at both
  widths.
- Taught in: templates/copy-deliverable.md,
  frameworks/copy-patterns-at-scale.md,
  playbooks/product-descriptions.md, playbooks/social-captions.md,
  checklists/pre-handoff.md
- State: partly built
- Backed by: skills/copywriter/templates/copy-deliverable.md,
  skills/copywriter/examples/sahaab-landing-page.md,
  packages/site-judge/src/run.ts,
  packages/studio/src/layout-check.ts
- Gap: no slot-budget check in code; the deck to build to judge loop has not
  been run end to end. S.

### C18. Copy tests and what they teach

- Mastery: sets up a fair test of two versions, reads the result with the right
  sample, and keeps the lesson.
- Proof task: plan a headline test for the daleel search ads and read a fixture
  result.
- Measured by: admath-test tests: sample size and verdict.
- Pass line: sample size equals the hand calculation; a result below the sample
  gets no verdict. Reference: NIST test formulae as the pack quotes them.
- Taught in: frameworks/testing-copy.md, playbooks/paid-ad-copy.md (one
  variable per variant)
- State: partly built
- Backed by: packages/engine/src/marketing/admath-test.ts,
  packages/engine/tests/marketing/admath-test.test.ts,
  skills/copywriter/frameworks/testing-copy.md
- Gap: the maths runs and passes; writing the variants and filing the lesson are
  not measured. S.

### C19. Sector depth

- Mastery: writes in the sector's own words and rules: clinic, education,
  finance, motoring, food, retail, services.
- Proof task: write a short advert for each of ten sectors and run each through
  the gates.
- Measured by: preflight, taste lint and the sector sheet.
- Pass line: zero held words left; zero tells; each advert uses the sector's
  sheet vocabulary.
- Taught in: frameworks/sector-fmcg.md, frameworks/sector-government.md,
  frameworks/sector-hospitality.md, frameworks/sector-luxury.md,
  evals/copywriter/rubric-sectors.md
- State: partly built
- Backed by: skills/copywriter/frameworks/sector-fmcg.md,
  skills/copywriter/frameworks/sector-government.md,
  skills/copywriter/frameworks/sector-hospitality.md,
  skills/copywriter/frameworks/sector-luxury.md
- Gap: four sector frameworks; the industry playbooks cover more sectors than
  the copy pack does. S per sector.
