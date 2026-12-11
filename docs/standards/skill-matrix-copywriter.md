# Skill matrix: the copywriter

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line names its reference standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **taste lint and score** (`packages/engine/src/marketing/taste-*.ts`):
  finds stock English and Arabic phrasing; scores a sheet.
- **preflight** (`packages/engine/src/marketing/preflight*.ts`): holds
  claims, offers and sensitive words that lack evidence.
- **arabic copy check** (`arabic-copy*.ts`, `arabic-text*.ts`): digits,
  direction marks, punctuation and term spelling in Arabic copy.
- **lexicon** (`lexicon-*.ts`): whether a Gulf word is attested for a
  country on a day.
- **A reader panel**: three people who did not write the piece. No
  tool; the proof names it where used.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 9. Not built: 1. Rows: 12.

## Rows

### C01. Headlines, hooks and calls to action

- Mastery: a line that earns the next second: specific, one idea, a
  plain verb, no stock shape.
- Proof task: write ten headlines for the daleel search ads and the
  rimal captions; cut to the best three with reasons.
- Measured by: taste lint plus a reader panel ranking.
- Pass line: lint finds zero stock tells in the three; 3 of 3 readers
  can say what the line promises. Reference: the Ogilvy and Bernbach
  published copy craft, and the Cannes Lions copy shortlist.
- State: partly built
- Backed by: skills/copywriter/frameworks/headlines-hooks-ctas.md,
  skills/copywriter/frameworks/verbal-hooks-retention.md,
  packages/engine/src/marketing/taste-lint.ts,
  skills/copywriter/examples/daleel-search-ads.md
- Gap: lint finds stock words, not weak ideas; no panel trial.

### C02. Voice and messaging

- Mastery: one voice per brand, written down so another writer matches
  it, with words it uses and words it never uses.
- Proof task: write a voice sheet from the rimal brief; a second writer
  writes a caption from the sheet alone.
- Measured by: a blind reader panel and taste lint.
- Pass line: 3 of 3 readers pick the second writer's caption as the
  brand's from a set of three; lint finds zero tells. Reference: the
  Mailchimp and GOV.UK published voice guides, technique only.
- State: partly built
- Backed by: skills/copywriter/playbooks/brand-voice-and-messaging.md,
  skills/copywriter/frameworks/british-house-style.md,
  skills/copywriter/examples/rimal-instagram-captions.md
- Gap: no blind trial has been run.

### C03. Claims, proof and specificity

- Mastery: every claim has a source, a date and the number or fact; a
  vague claim is replaced or cut.
- Proof task: run a draft with five planted claims through the claims
  gate and fix each.
- Measured by: preflight tests and the claim-research framework.
- Pass line: every planted claim is held with its place; every claim
  left in the final has evidence in date; zero superlatives without
  proof. Reference: ASA CAP Code and UAE advertising rules as the pack
  cites them.
- State: built
- Backed by: packages/engine/src/marketing/preflight-claims.ts,
  packages/engine/tests/marketing/preflight.test.ts,
  skills/copywriter/frameworks/specificity-proof-claims.md,
  skills/copywriter/checklists/claims-and-policy.md
- Gap: none for the gate. It holds work for a person; it states no
  legal view.

### C04. Regulated wording

- Mastery: health, finance, property and gambling-adjacent copy that
  stays inside the regulator's wording and sends the rest to a person.
- Proof task: write a real-estate and a clinic ad and run both through
  the sector gates.
- Measured by: preflight and regulated tests.
- Pass line: zero held words left in the final; the licence line for
  the sector is present; each held word names its source. Reference:
  the regulators' published advertising rules, as written.
- State: partly built
- Backed by: skills/copywriter/frameworks/regulated-wording-by-regulator.md,
  skills/copywriter/frameworks/sector-real-estate.md,
  packages/engine/src/marketing/regulated.ts,
  packages/engine/tests/marketing/regulated.test.ts
- Gap: gates cover the sectors in the tables only; no check for sectors
  outside them.

### C05. Arabic writing

- Mastery: Arabic written as Arabic, for the Gulf reader: register,
  address and gender right, no calque from English.
- Proof task: write the rimal Ramadan WhatsApp text in Arabic and have
  the Arabic editor and the blind reader panel read it.
- Measured by: arabic copy check, lexicon and the blind reader panel.
- Pass line: the copy check finds zero faults; every dialect word is
  attested or marked; 3 of 3 readers call it written, not translated.
  Reference: Gulf press and the pack's attested-usage rule.
- State: partly built
- Backed by: skills/copywriter/frameworks/arabic-craft.md,
  skills/copywriter/frameworks/arabic-address-gender.md,
  skills/copywriter/checklists/arabic-calques-and-surfaces.md,
  packages/engine/src/marketing/arabic-copy-check.ts,
  packages/engine/src/marketing/lexicon-check.ts
- Gap: mechanics are checked; no reader-panel trial.

### C06. Transcreation

- Mastery: carries the idea across English and Arabic with its force
  intact, not the words, and says what changed and why.
- Proof task: transcreate a daleel headline and a rimal caption both
  ways; list every change.
- Measured by: arabic compare for protected terms and a bilingual
  reader.
- Pass line: every protected term is kept exactly; the bilingual reader
  scores the idea equal in both, 4 of 5 or more. Reference: the
  transcreation method of translation bodies (ITI, ATA), technique.
- State: partly built
- Backed by: skills/copywriter/frameworks/localisation-transcreation.md,
  skills/copywriter/playbooks/arabic-copy-and-transcreation.md,
  packages/engine/src/marketing/arabic-compare.ts
- Gap: compare checks words, not force; no bilingual panel run.

### C07. Long form and search

- Mastery: an article that answers the question, reads well and earns
  its place in search and in AI answers.
- Proof task: write the tharwa article from a keyword brief and read
  it against the SEO checklist.
- Measured by: the SEO specialist's page audit and a reader panel.
- Pass line: the audit finds zero blocking faults; every claim has a
  source; 3 of 3 readers finish it. Reference: Google's published
  helpful-content guidance and the NN/g web writing studies.
- State: partly built
- Backed by: skills/copywriter/playbooks/seo-article.md,
  skills/copywriter/frameworks/writing-for-search-and-ai.md,
  skills/copywriter/examples/tharwa-article.md,
  packages/site-look/src/audit-run.ts
- Gap: the audit reads a live page; no pre-publish read of a draft.

### C08. Scripts for voice and video

- Mastery: copy written for the ear and the screen: breath, beat, a
  hook inside two seconds, captions that match.
- Proof task: write a 30-second reel script and a radio spot and read
  both aloud against a timer.
- Measured by: the script's timing read aloud and the arabic compare
  of script against a transcript.
- Pass line: read time within 5 percent of the slot; the transcript of
  a spoken take differs from the script in zero protected words.
  Reference: the BBC and radio-centre published script practice.
- State: partly built
- Backed by: skills/copywriter/playbooks/video-and-reel-scripts.md,
  skills/copywriter/playbooks/radio-copy.md,
  skills/copywriter/frameworks/writing-for-screen.md,
  packages/engine/src/marketing/arabic-compare.ts
- Gap: no timing tool; compare needs a transcript from a take.

### C09. Email and messaging

- Mastery: one email or WhatsApp message with one job, a subject that
  tells the truth, consent kept and an exit.
- Proof task: write the rimal Ramadan emails and run them through the
  consent and claims gates.
- Measured by: preflight consent and offers tests.
- Pass line: zero held items left; each message has its consent basis
  and an exit line; subject lines make no claim the body lacks.
  Reference: the UAE and KSA messaging rules the pack cites, as
  written.
- State: partly built
- Backed by: skills/copywriter/playbooks/email-and-whatsapp.md,
  skills/copywriter/examples/rimal-ramadan-emails.md,
  packages/engine/src/marketing/preflight-consent.ts,
  packages/engine/src/marketing/preflight-offers.ts
- Gap: no inbox or rendering test of the written message.

### C10. Microcopy and UX writing

- Mastery: interface words that guide: labels, errors and empty states
  that tell a person what to do next.
- Proof task: write the sign-up error and empty states for a client
  screen and test five users on one task.
- Measured by: a task trial of five users.
- Pass line: 5 of 5 recover from each planted error without help.
  Reference: the GOV.UK and Material content design guidance.
- State: not built
- Backed by: skills/copywriter/frameworks/ux-writing-and-content-design.md,
  skills/copywriter/frameworks/readability-scanning-microcopy.md
- Gap: no trial has been run and no tool reads interface copy.

### C11. Editing and self-check

- Mastery: cuts the draft by a third without losing the point, and
  finds its own faults before handing off.
- Proof task: edit a 300-word draft with planted padding, repeats and
  an unsupported claim.
- Measured by: taste lint and the pre-hand-off checklist.
- Pass line: every planted fault is gone; word count down by at least
  25 percent; the point is kept per a second reader; lint finds zero.
  Reference: the Economist and Guardian published style guides.
- State: partly built
- Backed by: skills/copywriter/frameworks/editing-passes.md,
  skills/copywriter/playbooks/edit-proof-self-check.md,
  skills/copywriter/checklists/pre-handoff.md,
  packages/engine/src/marketing/taste-lint.ts
- Gap: no planted-fault drill has been written or run.

### C12. Gulf calendar and season

- Mastery: copy placed in the right phase of Ramadan, Eid and national
  days, and not written for a day that has passed.
- Proof task: write a three-week Ramadan plan and check every dated
  line against the calendar.
- Measured by: gulf calendar check tests.
- Pass line: every dated line falls in its stated phase; none falls in
  the quiet window; iftar timing line opens after the stated hour.
  Reference: the published Umm al-Qura and Gulf moon-sighting
  practice, as the pack states it.
- State: built
- Backed by: packages/engine/src/marketing/gulf-calendar-check.ts,
  packages/engine/tests/marketing/gulf-calendar-ramadan.test.ts,
  skills/copywriter/playbooks/seasonal-copy.md
- Gap: none for dates. Ramadan start is read from the table until
  announced.
