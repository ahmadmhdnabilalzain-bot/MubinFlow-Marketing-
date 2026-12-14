# Proofreader marks: separating errors from style, and the count

Verified: 2026-12-13

## When to use it

Use it when a proofreader, editor or client returns a page of marks
and someone asks how many mistakes there were, or when a client says
"your copy has lots of errors" and the marks mix spelling with taste.
For how to give notes to a writer, read
[mentoring and editing writers](../playbooks/mentoring-and-editing-writers.md);
for the passes themselves, [editing passes](editing-passes.md).

## The four classes

Put every mark in exactly one class. The class is decided by what you
can point to, not by how sure the marker sounds [judgment].

1. **Error of fact or figure.** A wrong price, date, name, number or
   claim. Evidence: the client's fact sheet, the brand sheet, the
   source.
2. **Spelling, grammar and punctuation error.** Evidence: a
   dictionary entry, a grammar rule, or an agreement or tense fault
   that breaks the sentence. A British variant is not an error: the
   house style keeps "-ise" and uses "-ize" only where a client brand
   does ([house style](british-house-style.md)), so "organize" in
   running copy is class 3, not class 2 [judgment].
3. **House-style breach.** A written rule of the client's guide or the
   house style that the copy does not follow (date order, "AED 1,450",
   one exclamation mark). Evidence: the rule, quoted with its file.
4. **Taste.** Rhythm, a synonym, a joke, the proofreader's preferred
   phrasing. No rule fails. Label it "taste, your call".

A mark with no evidence goes to "unclassified": ask the marker for
the rule or the source. It is not counted until classified.

## Steps

1. **List every mark** with its line, the mark and the evidence. Done
   when the list has no mark without a line number.
2. **Classify each** into one of the four classes. Done when every
   row has a class or "unclassified, asked".
3. **Merge repeats.** The same fault repeated (one name spelt wrongly
   six times) is six instances and one cause. Count and report both.
4. **Count the errors:** classes 1 and 2 only. Report class 3 beside
   it, and class 4 as a separate list of suggestions.
5. **State the rate** as errors per 1,000 words, so a long piece and
   a short one compare. Rate = errors / words x 1,000.
6. **Fix and send:** correct classes 1 to 3 at once; accept or
   decline class 4 with a reason; return a clean version and the
   change log, not the marked-up page.
7. **Send Arabic marks** to the Arabic Editor (`arabic-editor`); count
   them there under their own severity ladder, not here.
8. **Log the causes** for the writer in the fault log (the faults
   worth logging are in the mentoring playbook).

## What to show the client

A small table: errors (class 1 and 2, instances and causes), house
style breaches, suggestions accepted and declined. Never "46 marks"
as one figure: it counts taste as mistakes and makes the copy look
worse than it was.

Worked case (Rimal Roastery newsletter, fictional, 1,250 words): the
proofreader returns 38 marks. Classified: 4 wrong figures or
dates, 9 spelling, 3 agreement and punctuation, 6 house style (date
order, AED format), 16 taste. Errors = 4 + 9 + 3 = 16, a rate of 12.8
per 1,000 words. The 9 spelling marks are 3 causes (one misspelt name
four times, two others). House style 6 sits beside it. The 16 taste
marks go back as suggestions: 5 taken, 11 declined with a reason.
Client sentence: "16 errors in 1,250 words, all fixed; 6 style
points fixed; 16 suggestions, 5 taken."

When the standard move is wrong: where the client's own spelling
differs from the dictionary (a brand name, "Center" in a name), the
brand's form is correct and the mark is withdrawn; note it on the
brand sheet. Where a regulated word or claim is marked as taste
("this sounds strong"), it is a claim check: send it to
[claims](../checklists/claims-and-policy.md).

## Failure modes

- Counting every mark as a mistake. Detect: one number, no classes.
- Counting a variant as an error. Detect: the evidence is "I prefer".
- Hiding errors among taste. Detect: classes 1 and 2 not itemised.

## Methods from the trade, and a run (read 2026-12-14) [S14120]
- **Proofreading compares two things** (the proof against the approved
  copy), unlike copy editing, which improves the text itself [S14120].
  So a proofread of a landing page is a comparison against the
  approved `copy-deliverable`, line by line, in both languages; a
  suggestion beyond that is class 4.
- **Copy holding and double reading.** One reads the source aloud while
  another follows the proof, or two readers check in turn and both
  initial it; a single reader can record the source and listen while
  reading the proof [S14120]. Use a second reader for a price table or
  a regulated line.
- **Checklists help but are never comprehensive** [S14120]: the
  pre-handoff checklist finds the usual faults, a read finds the rest.
- **Rate run.** An invented 640-word page with 3 class 1 errors and 5
  class 2 errors is 8 errors, a rate of 12.5 per 1,000 words. Compare
  like with like: a price list and an essay differ.

## Decision rules
1. Classify before counting; no class, no count.
2. Count classes 1 and 2 only; class 3 is reported beside; class 4 is a
   list of suggestions.
3. Repeats are one cause and many instances; report both.
4. Facts are proofread against the fact sheet, never against memory.
5. Arabic marks go to the Arabic editor under their own scale.
6. A clean version and a change log go back, not a marked page.

## Traps
- Counting taste as error and angering the client.
- Missing the transposed digits in a phone number or price.
- Checking Arabic digits and Latin digits by eye in a mixed line.
- A proof read on the screen in which it was written.
- Reading for sense and missing the typo.

## Choosing
- Full comparison read: fits a regulated page, price list or contract
  extract; a scan fits a social caption.
- Double reading: fits money and licence lines; a single read fits a
  low-risk post.
- Read aloud or copy holding: fits numbers and names; a visual read
  fits layout.
- Error rate per 1,000 words: fits comparing writers or batches; a raw
  count fits a short piece.
Choose by the cost of an error on this piece.

Sources: [S14120].
