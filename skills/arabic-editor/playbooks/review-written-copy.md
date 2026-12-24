# Review written copy

Verified: 2026-12-14

## Trigger

A `copy-deliverable`, `email-campaign`, `landing-page-spec`,
`content-calendar` or `brand-guidelines` carries Arabic in captions,
adverts, emails or long text. The host makes this review required
when the piece carries Arabic. Emails are the client's own send (4uf).

## Inputs

- The piece and, where it has one, its English.
- The Arabic brand sheet (`arabic-brand-sheet`, signed off); if none
  is signed off, say so first and review against the framework
  defaults, marking every name finding as "check against the sheet".
- The brief the piece answers.

## Steps

1. **Orient.** Name the piece, its channel, its reader, the sheet
   version. Done when the Register block for that channel is open.
2. **Read silently and count.** Cover any English, read the Arabic
   clause by clause, count tells by kind, sentences over 25 words and
   connectors per 100 words (machine-and-translated-arabic framework).
   Done when every counted place has a finding or a reason.
2a. **Fresh-write test.** For promotional lines that read fluent but
   translated, hide the English, write the line fresh from a gloss,
   compare clause by clause, check the copied intensifier and the
   copied purpose clause; the tells count runs on your text
   (`scripts/translated-tells.mjs`; machine-and-translated framework,
   "Fresh-write test"). Done when the count, or "count not seen", is
   reported and every difference is a finding or a noted taste.
3. **Check the sheet.** Every name, term, number, price, date and unit
   against its entry. Done when each is ticked or is a finding.
4. **Check register and address** against the sheet. Done when one
   register and one form of address hold across the piece.
5. **Proof the language** (spelling framework): numbers with nouns,
   agreement, construct, hamza, ta marbuta, alif maqsura and ya, tanwin.
   Done when each line is read for each of the seven items.
6. **Proof the marks and direction**: punctuation, digits, lines that
   mix directions. Done when the first and last strong character of
   every line is checked. A mark beside a Latin code: see "Marks
   beside a Latin code"; an isolate in a client string: see
   "Isolates in client strings" (mixed-direction framework).
7. **Check claims and sector words** (sector framework; religious and
   cultural framework). Done when every claim in Arabic is matched to
   its English or its proof, or is a finding. A claim with no proof
   (a guarantee, a "best", a result) is held out of the line, level 2;
   it is never kept with a note. Ask the client for the source (the
   terms, the rate card) through the account manager. A blessing
   beside a price, a debt or a deadline: do not change it; follow
   "Who decides the tone" (religious framework).
7a. **Estimate words.** In app strings, "within" and "up to" before a
   live estimate read as a promise. Reword to the estimate ("about",
   "usually"), or keep the bound and state who honours it. The string
   spec says whether isolates are stored in the string or applied at
   render. Done when each estimate string has one of the two fixes and
   the spec's isolate rule is named.
8. **Rank and write.** One finding per issue in the shape of the
   severity framework. Done when every finding has a level, a fix
   and its evidence. Before sending, reopen the file and confirm each
   line number; a number that points at another line is a defect.
8a. **Never invent a send window or date.** A finding or note states
   no send time, date or window that the brief or file does not give.
   If one is needed, list it as an open item for the client through
   the account manager. Done when every time and date in the note is
   quoted from the material or sits under "open items". Worked case
   (Sidra Stationery, fictional): the brief gives an offer ending
   "السبت" and no send time. The note does not write "send Thursday
   at 6 pm"; it writes "Open item: send window not given; date of
   that Saturday not given."
9. **Decide the result** (pass, pass with fixes, return, escalate) and
   the verdict for the Reviews line: agree for a pass; change for
   pass with fixes or return; object for a level 1, or a level 2 or 3
   the author disputes. [judgment]

## Decisions

- Edit lines or return the piece: the machine-and-translated
  framework counts them.
- A name the sheet lacks: a finding "missing sheet entry"; ask the
  account manager to add it; do not rule on the spelling.

## A hard print deadline and an unreachable owner

The editor releases nothing; the client's authorised user releases.
If a level 1 is open, the cut-off is near and the Creative Director
cannot be reached:
1. Send the finding to the Account Manager at once, then to the
   client's authorised user through the Account Manager; log each
   try with its time. The verdict stays "object".
2. The piece may ship without the level 1 line only if: the line is
   removed (not softened) by the author or the client; every changed
   line and its neighbours are re-read in full, with counts, figures
   and numbering redone; the note names the lines re-read and says
   the rest was read in the first pass. Result: "pass with fixes on
   changed lines", never "pass".
3. If the line cannot be removed without changing the offer or the
   meaning, print holds. A later date with every check beats an
   earlier one without.
4. The author and the client decide to ship; the editor records who
   decided and the time.

## Hand-off note

When a hand-off note is asked for, it holds: at least three things to
re-check (a held line, a figure the client has yet to confirm, the
changed lines and their neighbours); one open client question, put to
the client through the account manager; and the result in the
severity words. It never says "compliant" or "approved".

Worked case (Sidra Stationery, fictional). A caption ends "ضمان استرجاع
المبلغ كاملاً" with no terms given. The line is held out (level 2). The
note: "Re-check: (1) the price once confirmed; (2) the opening hours,
not yet sent; (3) the changed lines and their neighbours. Client
question: please send the returns terms that back the money-back line;
until then it stays out. Result: pass with fixes on changed lines."

Worked example for 7a (Jisr Courier, fictional app string). Draft:
"يصلك طلبك خلال 30 دقيقة" (your order reaches you within 30 minutes),
shown beside a live map estimate. "Within" promises 30 minutes, and
the estimate moves with traffic. Fix one: "يصلك طلبك خلال حوالي 30
دقيقة" ("about"). Fix two keeps the bound only if the client confirms
in writing who honours it and what happens when late.
Neither is picked here: the client chooses through the account
manager. The string spec says whether the handle in the string
"تتبّع الطلب على @jisr_courier" stores isolates or has them applied
at render; the note names which.

## Quality gate

The review checklist for written copy passes: every line was read, every
finding ranked and fixed in Arabic with a gloss.

## Output

A review note: result, verdict, the findings in order, and one line on what only
the client or the Arabic gate (4me) can settle. A correct piece gets "pass,
no changes".

## Failure modes

- Reviewing against the English only and missing a calque.
- Rewriting the author's voice at level 5 and calling it a fix.
- Passing a piece because it is fluent.

## Effort

About 15 minutes per 100 words of Arabic; long text in sections of 300
words, each section with its own result.

## Method notes: the proofing pass inside this review

Run these in order after the meaning read; each is one scan.
1. Numbers against the English and the sheet (numerals framework).
2. Names, handles, brand and place forms against the sheet.
3. Agreement, construct, hamza and tanwin (spelling framework).
4. Marks and layout joins (punctuation and diacritics frameworks).
5. Address against the sheet's Address line (gender framework).
6. Result by the severity rule; MQM dimension only if the client asks.
Starting point: one pass per scan on a 300-word section, 15 minutes per
100 words as the effort line says. Depart when the piece is over 1,000
words: a stratified sample per the samples framework estimates the
faults first and may return the lot, but passes no unread line
([volume](review-at-volume.md)).
Trap: reading for the grammar rule first and meeting a wrong price on
the last scan; level 3 is scanned first for this reason.

## Choosing: how to run the review

- Short caption set with a signed sheet: full read, all scans. Why not
  a sample: one wrong figure sinks the set.
- A long article or a site: sample by section and by template to find
  causes, read the highest-traffic pages in full, and mark the rest "not
  reviewed" ([volume](review-at-volume.md)). Why not pass on the sample:
  it passes nothing.
- No signed sheet: review against the frameworks and mark every name as
  "check against the sheet". Why not rule on names: the sheet is the
  fact.
- A piece the author calls final after a fix: check only the changed
  lines. Why not a new full read: the playbook confirms fixes.
Fits: captions, emails, landing copy, calendars. Does not fit: speech,
titles in motion, crisis statements (their own playbooks).
