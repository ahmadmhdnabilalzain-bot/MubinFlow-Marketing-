# Review a crisis or recall statement

## Trigger

A statement about a recall, an incident, an outage or an apology is
ready in two languages, usually in three sizes (full statement, SMS,
push), and a release time is fixed. The review comes before any
channel is loaded.

## Inputs

- The English statement as the client's legal team approved it, with
  the facts list (what, which batch or date, what to do, where to
  ask) and the release time.
- The Arabic brand sheet: register, address, blessings barred,
  currency and digits.
- The channel limits the client sends through.

## Steps

1. **Fix the facts list.** From the English, write the facts the
   statement may state: product, batch code, dates, action, refund,
   phone line, authority informed. Done when each fact has a source
   line in the English.
2. **Read the apology register.** The apology is one plain verb in
   msa: "نعتذر إليكم" (we apologise to you). No added "any
   inconvenience" (أي إزعاج) where the English owns the fault; no
   blame of a supplier or a customer the English does not name; no
   "unfortunately" opener; no blessing (إن شاء الله, بإذن الله) beside a
   safety or health line. Done when every apology word has an
   English counterpart. [judgment]
3. **Check every claim against the English**, word by word: "according
   to our tests so far" must not become "completely safe"; "we have
   informed the authority" must not become "the authority approved".
   Name no regulator as approving, and write no claim of acceptance.
   Done when no sentence claims more or less than the English. A
   minimised risk ("a few", "rare") added in Arabic is level 2.
4. **Check the instruction to the customer** is exact and the same
   in all sizes: what to do (do not eat, return, keep the receipt or
   not), what they get back, and whom to call. Address in the plural
   masculine per the sheet.
5. **Count the short sizes**, in UTF-16 code units, as an SMS gateway
   counts them (see below). Done when each size has a number.
6. **Check the line ends** of the batch code and the phone number:
   a Latin code or a number at a line end in a right-to-left line
   moves; put each on its own line after a colon (mixed-direction
   framework).
7. **Run the release clock** (below) and write the holding line.
8. **Write the verdict** in the result words of the
   [severity ranking](../frameworks/severity-ranking.md): pass, pass
   with fixes, return or escalate, with the corrected Arabic and gloss,
   and what automated checks cannot settle.

## Counting the short sizes

- **SMS**: Arabic text is sent as UCS-2 (16-bit units) [S38]. The units
  per message and per part are in
  [SMS segments](../../platform-specs/sms-segments.md); read them
  there, not here. Count
  every character: letters, spaces, digits, punctuation and any
  [LRM]; an emoji counts as two. A statement SMS is kept to one
  message (the single-message limit in the segments file), so the facts
  are not split across parts.
- **Push**: the house limit is 40 characters for the line that shows
  on a lock screen, then the facts again in the app screen. The count
  is made the same way; the number is the editor's rule of thumb, not a
  platform limit, and the platform's own preview settles the cut-off.
  [judgment]
- All three sizes carry the same facts, figures and batch code; a size
  is trimmed, never changed (ledger 4df). Show the count beside each
  line, e.g. "(64)".

## The release clock

Work back from R, the client's release time: the hour the statement
goes out to the public, not the hour the English was approved. The
editor's cut-off is R minus 1 hour. Level 2 findings go to the
Creative Director at R minus 2 hours; if there is no answer by R
minus 1 hour 30 minutes they go to the Account Manager.
- R minus 3 hours: English and facts list final, nothing added after.
- R minus 2 hours: Arabic first review returned; level 1 and 2
  findings go the same hour to the creative director.
- R minus 1 hour: corrected Arabic re-read, counts shown, level 1 to 3
  findings closed or escalated.
- R minus 30 minutes: the client's authorised user releases; the
  editor releases nothing and passes nothing it has not re-read.
- If the check cannot finish by the cut-off (R minus 1 hour), the
  holding line goes in its place: facts only, msa, the same figures,
  no new claim, "المزيد من التفاصيل قريباً" at most. No step is
  skipped to make the time; a later release with every check beats an
  earlier one without.
- Worked case (invented, a pressure-cooker lid recall): R = 11:30.
  English and facts final 08:30; Arabic first review returned 09:30,
  level 1 and 2 findings to the Creative Director in the same hour
  (the level 2 escalation hour is 09:30; silent at 10:00, the Account
  Manager); re-read and counts 10:30 (the cut-off; past it, the
  holding line goes in place); authorised user releases 11:00;
  statement out 11:30. Method: write R, subtract 3, 2, 1.5, 1 and
  0.5 hours, and put each clock time beside its step.
- A legal request or a warmth request (a blessing, a dialect voice)
  is settled by the sheet and the client's legal team through the
  account manager, never by the editor.

## Decisions

- A blessing beside a safety line: remove, level 2.
- The chief executive's own voice or dialect: not verified, so msa by
  the sheet; a separate warm line only for a reply channel.
- A level 1 to 3 finding is never dropped to meet a time.

## Quality gate

Every size counted, every claim matched to the English, the holding
line written, and the list of what only the client or a render settles.

## Output

Verdict, ranked findings with fixes and gloss, the counted short
sizes, the holding line, the escalation order with times, the list of
automated-check items (tone, shaping of the batch code, the Latin
code at a line end).

## Failure modes

- Fixing spelling and calques while the claim errors stay.
- A short size that changes a figure to fit.
- Skipping the re-read to save ten minutes.

## Effort

About 15 minutes per 100 words per size, plus 10 minutes for the
count and the holding line.

## Method of a senior, in more detail

Verified: 2026-12-14.
- **Facts list first, language second.** Every number, batch code,
  date and phone line is checked against the approved English before
  any wording is read.
- **One apology, one instruction.** The statement says what happened,
  what to do and where to ask, in that order, in all sizes.
- **Count the short sizes the way the sender counts**: UTF-16 code
  units for SMS; the push limit is the house rule, tested in the
  platform preview. [S38]
- **Read for what a hurried reader keeps**: the first sentence and
  the instruction.
- **Read the holding line** as a separate piece: it must not promise
  the facts it does not yet hold.

## More traps

- "Safe" added where the English says "no reports of harm so far".
- A regulator named as having approved a step.
- A blessing beside a health or safety line.
- A batch code at a line end, in a right-to-left line: it moves.
- A phone number split across an SMS segment boundary.
- A statement that blames a supplier the English does not name.
- Three sizes with three different refund or return instructions.
- A time zone or a date left out of a deadline.

## Choosing: statement, holding line or hold

- Facts confirmed and English approved: release the full statement.
  Why not a shorter one first: partial facts invite a second
  statement.
- Facts still open at the cut-off: the holding line, which promises
  an update time. Why not a guess: a wrong fact is worse than a late
  one.
- English not approved by the client's legal team: hold the Arabic.
  Why not release it ahead: the English is the reference.
- A level 1 or 2 finding unresolved at R minus 1 hour: escalate to
  the creative director, then the account manager. Why: the clock is
  fixed, the wording is not.
