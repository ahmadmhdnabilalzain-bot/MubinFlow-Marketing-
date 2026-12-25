# Automated review: the checks that replace a person

Owner decision `LEDGER.md` 4er (2026-12-11): no person is in the
loop. Every check that once waited for a native reader or a stranger
is run by the system on every job. This file names each check, its
pass line and the honesty rule. Packs link here instead of repeating
the lines.

Verified: 2026-12-11

## The checks

- **Machine Arabic check** replaces a person reading the render.
  Pass: every word reads back at each size asked, no missing
  glyph, joins, direction and digits right.
- **Blind reader panel** replaces a native reader. Pass: the
  editor, Gulf and back-translation readers all pass, no drift.
- **Risk classes avoided** replaces a person releasing risky
  wording. Pass: no legal, religious, royal, national or health
  wording is published.
- **Machine stranger test** replaces a stranger shown the mark.
  Pass: name and sector read as set out below.
- **Blind guide task** replaces a person using the guide, and a
  stranger's trial of guidelines. Pass: 3 of 3 placements correct.
- **Accessibility walk** replaces a person using a screen reader.
  Pass: as set out below.
- **Throttled phone run** replaces a real phone. Pass: as set out
  below.
- **Blind task visitors** replace usability participants and
  interviews. Pass: as set out below.
- **Audio read-back** replaces a person listening to a voice or a
  paid spot. Pass: as set out below.

### Machine Arabic check

- The real page or mark is rendered with its real fonts and read
  back by OCR at 16, 24, 32 and 64 px (more if asked). Tashkeel,
  tatweel, alef and yaa forms and digits are normalised, then both
  sides are compared word by word.
- Shaping is checked glyph by glyph: no `.notdef`, letters that
  should join do join, runs are right to left, digits are the set
  the brief chose and never mixed in one run, no Latin punctuation
  in an Arabic run where an Arabic form exists.
- Page signs: `lang="ar"` and `dir="rtl"` on Arabic blocks, Arabic
  as DOM text, the face loaded.
- Verdict `passed`, `failed` or `unsure`. A word that does not read
  back, or a shaping fault, is `failed`. Read-back below the set
  threshold is `unsure`, and `unsure` is not a pass.
- It checks letters and shaping, not meaning. The panel judges
  meaning.

### Blind reader panel

- Three model readers read every word apart from each other, each
  seeing only the piece, its audience and channel: the Arabic editor
  (spelling, grammar, brand sheet), the Gulf reader (register,
  dialect, address, sensitivity) and a back-translation reader that
  sees only the Arabic and writes the English meaning. A fourth call
  compares that English with the brief's intent and marks drift.
- The piece passes only when all three pass and there is no drift.
  Any `failed` or `unsure` goes back to the writer: at most 3
  rewrite rounds, then the piece is refused with the findings.
- An answer that does not parse is a failed reading, retried once.
- The panel is an extra read; alone it passes nothing. Arabic is
  served only after the Arabic gate with its Opus second check
  (4me, 4mn).
- The readers are models. Say so; see the honesty rule.

### Risk classes avoided

- Legal, religious, royal, national and health wording is never
  passed by the panel. The result is `refused-risky` with the span.
  The system rewrites to avoid the claim, or leaves it out and tells
  the client what was left out and why. Nobody is asked to release
  it.

### Machine stranger test

- The mark is rasterised at 16, 24, 32 and 64 px and under a blur
  series; the silhouette must survive (perceptual hash against the
  256 px reference) and must not be confused with a plain generic
  mark in the comparison set.
- The name must read back by OCR at each size.
- N blind model viewers (default 5) each see the mark once, with no
  brief, and answer in a fixed shape: the name they read, the
  sector, three words for the feeling. Pass: the name read by at
  least 4 of 5 at full size and 3 of 5 at 32 px, and the sector
  placed by at least 3 of 5.

### Blind guide task

- A model given only the short guide page places the mark on three
  layouts (light, dark, photo) as position, size and colour version.
  A checker measures clear space, minimum size and colour rule from
  the guide's numbers. Pass: 3 of 3 correct.

### Accessibility walk

- An automated walk of the main task in Chromium, by keyboard only,
  with the accessibility tree read at each step (role, name, state).
- Pass: every control on the path has an accessible name and a role;
  every control is reachable by Tab in a sensible order and operable
  by keyboard (Enter, Space, arrows, Escape); no keyboard trap;
  focus is visible at every step; reading order in the tree equals
  the visual order; Arabic blocks carry `lang` and `dir`; the task
  is completed (the end state is reached and recorded).
- Fail: any control unnamed, unreachable or inoperable, or the task
  not completed. The step and the tree node are recorded.
- It reads the tree a screen reader reads. It is not a person using
  one, and the result never says it was.

### Throttled phone run

- site-judge runs the page on its throttled phone profile at 390 by
  844 with touch emulation (tap, scroll, no hover) and the
  network and CPU throttle the profile sets.
- Pass: the main task is completed by touch alone; nothing is
  clipped or off-screen; targets are at least 44 by 44 CSS px; no
  horizontal scroll; the load measures meet the standard.
- Fail: the task is not completed, or any pass line is missed.
- It is an emulated phone, not a handset. Say so.

### Blind task visitors

- N blind model visitors (default 5) are given only the task, for
  example "book a first visit". They get no brief and no code, only
  what a visitor sees: the page, by screenshots and the accessibility
  tree, in the browser.
- Each must complete the task. Record the time, the number of
  steps, and where they stalled (the step, the element, what they
  said they expected).
- Pass: at least 4 of 5 complete the task, and none stalls at the
  same step more than once in 5. A shared stall is a finding for the
  designer, and the task is run again after the fix.
- They are models. Findings are not quoted as what people said.

### Audio read-back

- Speech-to-text reads the exported audio back, on the full mix and
  on a phone-speaker fold-down. The transcript is compared with the
  script word by word. Loudness is measured on the export
  (integrated, short-term maximum, true peak).
- Pass: every script word and every name, number and price matches;
  the fold-down's word error rate is within 2 points of the full
  mix; loudness is inside the delivery line's tolerance; for Arabic
  the reader panel also passes the transcript.
- Where read-back fails and cannot be fixed, the line is avoided or
  left out, and the client is told which and why. A failed voice is
  never published on the machine's say-so.
- It is a read-back, not a person's ear. Say so.

### Where the client themself acts

- Two holds stay, because only the client can act: the client's own
  approval of a piece or a claim about their business, and the
  client signing in to link an account. Everything else is a
  machine check. Nothing else waits for a person.

## Regulatory holds without a person

Where a pack once said "stop and ask a person" for a permit, a
complaint to a regulator, a legal letter or a matter of law, the
automated rule is:

- The system does not proceed with the act that needs the permit or
  the legal answer. It leaves the claim or post out; the rest of the
  piece goes on.
- It tells the client in plain words what is needed from them: their
  own permit number, their written approval, or their lawyer's
  answer. It names the safe version that needs none of them.
- It resumes only when the client supplies the answer in writing. The
  system records the hold, the date and the answer. A call or a
  silence does not lift it.
- The client is the only person in the loop. The system never judges
  a matter of law, never contacts a regulator, court or lawyer, and
  never gives legal advice. A regulator's or lawyer's letter goes to
  the client; the system preserves the items and holds related ones.
- A lifted hold is the client's written word, not a claim of
  compliance, certification or regulator acceptance.

## Unconfirmed means the safe default

No person is waiting to confirm a window, a rule, a seller clause, a
continuity detail or a source. One rule applies everywhere:

- What no automated check and no written material from the client
  confirms is **not confirmed**. Treat it so, and apply the safe
  default named at that place: the stricter rule, the shorter window,
  no claim, the source left out, no shoot.
- Where a shoot or a set was the plan, the system generates the shot
  or uses the client's own footage instead. It does not wait.
- Record the item as `not confirmed` with the default applied and the
  date. If a later check or the client's own written material
  confirms it, the record is updated; nothing is assumed meanwhile.
- A default is never a claim that the rule was checked or met.

## Honesty rule

- Never write or say that a person, a native speaker, a calligrapher,
  a stranger, a screen-reader user or a listener checked anything. The words are
  "checked by automated readers".
- Name what ran: the machine read-back, the shaping check, the
  panel, the viewers. Give the date and the result of each.
- A model reader is a model. It does not stand in for a person's
  ear, and nothing says it does.
- A passed check is not a claim of compliance, certification or
  regulator acceptance, and not a claim that a mark is unique or
  registrable.

## Where it applies

[Website standard](../../skills/quality-reviewer/frameworks/website-standard.md)
line 9, the
[logo sheet](../../skills/quality-reviewer/checklists/logo-sheet.md)
line 6, the gulf-reader and arabic-editor packs, the logo
designer's hand-over and the operations manager's
[sign-off gates](../../skills/operations-manager/playbooks/sign-off-gates.md).
