ROLE: WORKER

# E1R3 fix: graphic-designer

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-graphic-designer.

## Fixes

F1. Hold conflicts, check the season, keep claims with their owner
(`playbooks/release-unsigned-work.md`: promote the "Rules for the copy
and the dates" block into numbered steps with a "Done when"; Router line
"the brief says X but the copy says Y" gains "two prices", "offer
window", "claim changed after approval"). Method:
1. Before building, write a conflict register: every place two values
   differ (language against language, brief against copy, price, offer
   terms, size or volume, a claim stronger in one language).
2. Hold both values. The layout slot carries a visible placeholder
   "CONFLICT: A or B" in every file and both languages. Never
   overwrite one language to match the other; the copy is the client's.
3. Claim strength: a claim worded more strongly in one language than
   its twin ("free of" against "no added") is a conflict, not a
   translation choice; the stronger wording needs the client's evidence.
4. Season check: run `scripts/window-clash.mjs <start> <end>
   <name:start:end>...` with the ranges read from the uae-market
   calendars. For every overlap list the consequences: opening hours
   line, daytime eating or drinking imagery in the fasting month, a sale
   end falling in a closure, delivery cut-offs. Flag with the dates.
5. State carousel order and swipe direction in the notes.
6. A client change to an approved claim: hold the files, question the
   supplied figure against the client's document, offer the unchanged
   signed claim, price the change as a change order paid first (4ea),
   and ask the client's authorised user for written confirmation that
   the client holds whatever approval the claim needs. The agency
   neither holds nor judges that approval; compliance is read for what
   to ask. A matter the protocol sends upward is settled by the managing
   director (4gi), never sent to the owner.
Hand-in line: the Arabic text layer was extracted and read in logical
order; where a viewer stores it in visual order, say so.
Worked example (invented UAE case): a furniture retailer's sale set in
two languages with a price and an offer that differ, a window crossing
a public closure, and a stronger Arabic claim. Show register, files,
notes. Phrases: "conflict register", "claim strength", "written
confirmation that the client holds".

F2. Platform counts against a first-party log (`playbooks/paid-ads.md`,
new section after "Before you read a change"; Router line "cost per
purchase fell" gains "leads", "platform says", "server log", "iOS").
Method: 1. Rank sources: the client's own server or form log first, the
platform count second; say why. 2. iOS: when a person declines tracking
at the system prompt, the platform cannot attribute that conversion, so
its iOS count runs under the log; the gap is expected, not a fault.
3. A jump of about two times in one device family from a date points to
a double-fire; halve it and test whether it then agrees with the log.
4. Remove duplicate rows before any rate. 5. Write the reconciled
figure, the remaining gap and what would close it. Link, do not copy,
`../measurement/consent-and-privacy.md` and the measurement checklist.
Script: `scripts/reconcile-leads.mjs` (platform by device, log count,
suspected factor; prints halved figure and gap). Worked example: a
Fujairah dive school's lead form. Phrase: "first-party log".

F3. Barcode and curved labels (`frameworks/packaging-and-finishing.md`,
new section "Barcodes and curved labels"; Router line "barcode", "GTIN",
"check digit", "bottle label", "curved"). Method: 1. Validate the
supplied number's check digit (script `scripts/gtin-check.mjs`: weights
3 and 1 from the right, the digit that completes a multiple of ten).
2. If it fails, hold the number: never print a corrected number, in the
art or the human-readable line; reserve the box, label it
"NUMBER HELD", ask the client for the right one. 3. Curved face: bars
as a ladder (bars across the curve's axis) so the curve shortens bar
height, not width; print at full size; keep it off the front. 4. Ask
what the pack goes through after printing (heat, pressure, shrink); it
can change the surface the code sits on; ask for a scan test on a
processed pack. 5. Hold volume and claim conflicts as in F1. Worked
example: a cylindrical tea tin with a bad check digit. Phrase: "check
digit".

F4. Print files: spread loss, PDF flavour (`frameworks/print.md`,
`playbooks/prepare-print-files.md`). Spread: an image crossing the
centre of a bound spread loses a strip at the binding; ask the printer
for the loss, else hold about 3 mm each side [judgment]; keep faces,
letters and prices out of it; extend the picture across. Add to the
"Signatures and binding" section. Flavour: supply what the printer
names; when silent, send PDF/X-1a with transparency flattened by you and
say so; X-4 only when the printer asks. Phrase: "supply the flavour the
printer names". Add a worked example of a 24-page bilingual brochure.

F5. Digit classes (`playbooks/bilingual.md` step 6 and
`frameworks/arabic-type.md` Numerals): the note names the bidi class of
each digit set in use (European and Eastern Arabic-Indic digits are EN;
Arabic-Indic digits are AN; both weak numbers), says which set is used
and why, and sets each price or phone number as one isolate. Phrase:
"weak number classes". Worked example: a price line in an Arabic poster.

F6. Route and own template work (`SKILL.md` Router): add the words
"letterhead", "forms", "every branch", "fonts missing on some Macs" to
the template line, naming `playbooks/template-system.md` first; add to
step 10 of that playbook: owner named, review date, adoption count
as a number. Phrase: "adoption count".

F7. Colour complaint on a printed run (`playbooks/press-and-screen-on-
site.md`, new section "A colour complaint after the run"; Router line
"the print looks different", "the proof was fine"). Method: 1. Get
physical copies, the signed proof and the stock of each. 2. Read the
proof's stock; a proof on coated stock is not the reference for an
uncoated run (dot gain differs). 3. Measure the run against a reference
on the job stock (printer's uncoated characterisation or a proof on the
job stock), not against the coated proof. 4. If the agency signed a
proof on the wrong stock, the agency re-separates at its cost and the
managing director settles any share with the printer (4gi). Phrase:
"reference on the job stock".

## Lines to correct

- frameworks/print.md:34-39 and playbooks/prepare-print-files.md:56-57
  and :93-94: send X-4 if the printer is silent; must be F4 rule.
- frameworks/naming.md:60: "The owner decides deletions of client files";
  must say the client's authorised user decides and the managing
  director settles retention (4gi).
- playbooks/press-and-screen-on-site.md:25: "approval chain sits with
  the owner"; name the client's authorised user (4gi).

## Done when

F1 to F7 phrases sit in the files named, each with a worked example and
a Router line; three scripts tested on two fresh cases (edge: a window
touching one day of overlap; a check digit of 0; no suspected factor);
three corrections made, stale phrases gone pack-wide; COMMON checks pass.
