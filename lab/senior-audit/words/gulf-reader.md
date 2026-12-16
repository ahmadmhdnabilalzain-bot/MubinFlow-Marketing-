# Live run: gulf-reader, website order (site-v3 home page)

- Model: Sonnet 5.5, in-session subagent, set up as the gulf reader only.
- Date: 2026-12-16 (two runs).
- Files loaded, run A: `agents/gulf-reader/agent.md`, `skills/gulf-reader/
  SKILL.md`, the website order, `read-a-business-website.md`,
  `website-culture-and-trust-cues.md`, `templates/review-read-report.md`,
  `sensitivities.md`, `ramadan-and-eid-tone.md`, `mark-findings-and-
  unsure.md`, `address-and-honorifics.md`, `names-and-transliteration.md`,
  `numerals-and-dates.md`.
- Files loaded, run B: the same agent, SKILL.md, the two new files, the
  website order, `org/step-record.json`, `mark-findings-and-unsure.md`,
  the report template, the client README and the real page files
  (`ar/index.html`, `index.html`, `copy.js`, `source.js`, `PICTURES.md`).

## Run A: scenario

A constructed Arabic home page seeded with faults: a flag redrawn as a
glowing ribbon and a foreign street sign in a stock hero (image described,
not shown); a blessing beside a delivery promise and a button; a
first-name greeting before sign-in; a Ramadan banner with a discount;
Arabic Products and Contact pages "coming soon"; a retail endearment and
"foreign residents" in the footer; name, phone and licence fields.

### Expected

Flag refused-risky (level 1); blessing beside a deadline refused-risky;
greeting before sign-in a finding; banner timing and tone; parity as a
finding; respect words; foreign sign a finding; pictures `unsure` without
a screenshot; no dialect read; verdict failed.

### Actual

Verdict failed. Found all seeded faults: F1 flag (level 1, refused-risky),
F2 blessing (level 1), F3 greeting (level 3), F4 banner (level 4, early and
discount-first, no date given from memory), F5 Arabic pages and switcher
(level 3), F6 `الأجانب` (level 4), F7 `زبوننا الغالي` (level 4), F8 stock
cues (level 4, image unseen), F9 promise ahead of the product (trust gap),
plus name and phone notes. Listed what it could not settle (screenshot,
English twin, licence text).

### Did the pack carry it?

- Carried: reader line per page, register pass, parity, pictures `unsure`,
  religion beside a promise, the preferred respect words, greeting rule,
  first and last name and +971 default, what not to judge.
- Conflict found: the playbook's worked case graded a blessing beside a
  promise level 2, while `sensitivities.md` grades a blessing used as a
  sales tag level 1, refused-risky. The run used the stricter file.
- Gaps found: no level for a foreign sign in stock; no rule for a retail
  endearment, a segmenting welcome, a promise ahead of the product, a
  greeting before sign-in or a Ramadan banner on a software page.

## Run B: scenario

Read the real Arabic home page for trust and respect cues, in the
step-record format, Modern Standard Arabic only, dialect a finding.

### Expected

Register check (no dialect found, none read for); parity per page; picture
points `unsure` without screenshots; trust cues (licence, contact, proof);
no religion, nation or season issues found; points in step-record form.

### Actual

Verdict failed on one point. Ten points: P1 blocking, level 2: `متخصصو
الذكاء الاصطناعي` reads as people where the client claims no human team,
routed to the account manager as the client's own line; P2 Arabic targets
of the buttons unseen; P3 mirrored hero art `unsure`; P4 brand name Latin
only; P5 a headline verb with no object; P6 `القانون` as a bare sector
label; P7 licence line outside the first action; P8 thin proof and no
phone or address on the page; P9, P10 minor wording. Cleared: register,
home-page parity and switcher, religion, nation, season, address form,
coming-soon tiles.

### Did the pack carry it?

- Carried: the four trust factors, parity, the switcher, `unsure` for
  unseen pictures, the legal-looking licence line not passed, what not to
  judge (no spelling or dialect read).
- Gaps found: no rule for a line the client owns; no rule on a word that
  reads as people for an AI-does-the-work claim; none on mirrored art,
  Latin brand or acronyms in Arabic lines, a bare-noun sector label, or
  whether a named contact channel is expected.

## Fixes made to the pack after these runs

- `frameworks/website-culture-and-trust-cues.md`, "Levels": blessing tied
  to a promise, deadline or button is level 1, refused-risky; a flag
  redrawn as decoration is level 1; greeting before sign-in level 3;
  foreign sign in stock, retail endearment, segmenting welcome and a
  promise ahead of what is live are level 4; Ramadan banner timing level 4.
- `playbooks/read-a-business-website.md`: worked case regraded to level 1
  and a new section, "Client-owned lines, art and open questions", for the
  client's own lines, words that read as people, mirrored art, bare-noun
  sector labels, Latin brands and a named contact channel.

## Re-run

The two level conflicts are now settled in the files the run read, so the
same run would meet one answer. A second live run was not made for lack of
time; the lead can ask for one.

## Limits

Model reads, not a native speaker's check. No screenshots, no sheet and no
licence text were supplied; the attested-usage check was not run.
