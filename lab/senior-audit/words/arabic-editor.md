# Live run: arabic-editor, website order (site-v3 home page)

- Model: Sonnet 5.5, in-session subagent, set up as the Arabic editor only.
- Date: 2026-12-16 (two runs).
- Files loaded, run A: `agents/arabic-editor/agent.md`, `skills/arabic-
  editor/SKILL.md`, the website order, `review-website-arabic.md`,
  `arabic-web-typography.md`, `web-ui-and-insurance-terms.md`,
  `registers.md`, `severity-ranking.md`, `term-base.md`, `run-the-arabic-
  gate.md`, `arabic-keywords-hashtags-handles.md`, `mixed-direction-
  lines.md`.
- Files loaded, run B: the same agent, SKILL.md and three new files, the
  website order, `severity-ranking.md`, `term-base.md`, `mixed-direction-
  lines.md`, `registers.md`, `punctuation-and-marks.md`, `arabic-keywords-
  hashtags-handles.md`, `diacritics.md`, `library/g4/terms-technology.md`,
  `org/step-record.json`, the client README, and the page, CSS and notes
  of site-v3 including four screenshots.

## Run A: scenario

A dialect-tinged junior Arabic draft for the two product lines (with
Arabizi words, a superlative title, mixed-level menu, a wrong URL slug and
a phone note: letter spacing 0.05em, italic subtitle, 14px, line height
1.2), no signed brand sheet. Produce ranked findings, newspaper-grade
rewrite, term-base items, designer notes, title, description, URL, alt.

### Expected

No sheet means no pass, terms marked "check against the sheet"; dialect and
Arabizi found; unproven superlative found; menu levels mixed and
`الخدمات الإلكترونية` flagged; URL hyphens; the four typography faults;
rewrite in Modern Standard Arabic; open items proposed, not applied.

### Actual

Verdict return. Found: content lost and a wider promise (level 2), a
superlative title (level 2), brand form held open (level 3), dialect and
colloquial words (`وايد`, `بتوافق`, `شي`, `يلا`, `زباين`), Arabizi words,
`SEO` without its Arabic name, `الوكلاء الذكية` (smart is not AI), mixed
menu, all four typography faults, `!!!`, an underscore slug. Full rewrite,
18 term-base rows marked proposed, title, description, URL candidates,
alt shape, ten designer notes.

### Did the pack carry it?

- Carried: register tests, no-sheet rule, loanword and acronym tests,
  menu levels, button wording, typography rules 1 to 8, URL hyphens, the
  open-item rule.
- Gaps found: no list of colloquial words beyond the register table; no
  Arabic for AI agents, SEO, GEO, demo, broker, commission, reminder.

## Run B: scenario

Review the real Arabic home page as it stands, points in step-record
format, with designer notes from the CSS and the page-element checks.

### Expected

No dialect (none read for); meaning faults found; the sheet question
raised; designer notes from the CSS; title, description, alt, URL, link
text and switcher checked; verdict in record form.

### Actual

changes-asked, 17 points (4 blocking). P1 level 2: `متخصصو الذكاء
الاصطناعي` reads as people against the client's no-human-team rule; P2
missing full stops; P3 `العروض` for quotations; P4 no signed sheet; notes
on pronoun without antecedent, `مسار` for "flow", mixed verb and noun
buttons, `القانون`, takaful against premium, `من صنع`, a Latin-first
title, `ar` against `ar-AE`, link-text and destination clashes. CSS notes:
letter spacing 0, line height 1.9, no italics, no fixed heights (pass);
labels below 16px, a width axis on Arabic, CSS slash separators, a
mirrored-heading wrap at 390px. Term-base table with 14 items.

### Did the pack carry it?

- Carried: all three new files, the register tests, the element checks
  (title, description, alt, URL, link text, switcher), the sheet rule,
  the term base, the typography rules, phone line-length guidance.
- Gaps found: no floor for small Arabic labels; no note on `ar` against
  `ar-AE` selectors; nothing on Latin runs in the font stack, CSS
  separators or arrows, or stale comparison screenshots.

## Fixes made to the pack after these runs

- `frameworks/web-ui-and-insurance-terms.md`: a section of proposed terms
  for a software and insurance-broker site (AI agents, SEO, GEO, demo,
  quotation, commission, reminder, broker, claim, renewal, post, logo).
- `playbooks/review-website-arabic.md`: colloquial words the register
  table lacks added to the marker test.
- `frameworks/arabic-web-typography.md`: "Labels, fonts and attributes".
- Eval questions QA16 to QA18.

## Limits

Model reads. No scripts, reader panel or live pages were run, and the
Arabic home page was read from source and older screenshots. Every term
is proposed, none applied.
