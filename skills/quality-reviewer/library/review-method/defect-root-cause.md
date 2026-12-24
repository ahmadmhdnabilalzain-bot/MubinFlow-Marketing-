# Defect reports and root-cause grouping

Read when you write up what is wrong with a piece, when the same fault
returns, or when a batch shows many faults and the maker needs the one
change that removes most of them. The reviewer's job ends at a report the
maker can act on and, over time, at the cause the reports share.
Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [unverified] not read. Nothing
here needed a run; the methods are the reviewer's own.

## What was read and not read

- Read: the ISTQB glossary definitions of root cause and causal analysis
  ("an analysis technique aimed at identifying the root causes of
  defects; by directing corrective measures at root causes, the
  likelihood of defect recurrence is minimised") [S7503].
- Read 2026-12-14: the Lean Enterprise Institute page on 5 Whys (keep
  asking until the root cause is reached; five is not the point; it fits
  gaps from a standard) [S21005]; the IHI page on the cause and effect
  diagram (classic categories Materials, Methods, Equipment,
  Environment, People; a process form per step) [S21004]; the ISTQB
  entry on root cause analysis [S21006].
- Not read: the ASQ pages (a bot check blocked this reader) and any
  Pareto chart source. The six-branch creative fishbone in section 4 and
  the escape question are this pack's own [judgment], adapted from the
  five-branch form.

## 1. A report the maker can act on

Rule: one defect, one record, eight fields.

1. **Place:** asset id, version, second or pixel or line number.
2. **Evidence:** the frame, crop, timecode or quoted line. Never "looks
   off".
3. **Expected:** the brief line or spec row it breaks. A defect with no
   row is a taste note and is labelled so
   ([brief traceability](brief-traceability.md)).
4. **Actual:** what is there, in words a stranger can verify.
5. **Tier:** critical, major or minor, by the budget
   ([severity](../../frameworks/severity-and-the-budget.md)).
6. **Code:** the fault code ([catalogue](../../frameworks/fault-catalogue.md))
   so counts add up.
7. **One change:** the single change that cures it; where the model is
   the cause, the fall-back, not a prompt.
8. **Owner and how found:** who fixes it, and the check that found it
   (eye, script, panel), which matters for the escape question below.

Done when: a second reviewer, given only the record, finds the same
place and agrees what is wrong.

Trap: bundling. "Arabic copy has several problems" is not a record; five
records are, each with a place.

Trap: the cure as a diagnosis. "Rewrite the headline" names an action,
not what is wrong; the actual field says what is wrong and the change
field says the action.

## 2. Group before you chase causes

Count by code and by cause before you fix any one item. A pile of 40
defects is usually 4 causes [judgment].

- Pareto: sort the codes by count (and by tier-weighted count: critical 10,
  major 3, minor 1 [judgment]); the top two or three codes usually hold
  most of the weight. Fix those causes first.
- Cluster: faults sharing an asset template, a reference image, a prompt
  wording, a model setting, a translator or a day of work are one cause
  [sampling](../../frameworks/sampling-power.md).
- Repeats: a code that returns after a fix is a cause not removed; count it
  separately as "recurrence".

Done when: the report to the maker lists causes ranked by weight, each with
its defects beneath it.

## 3. Five whys, stopped in the right place

Ask "why" of the defect, then of the answer, until the answer is a thing a
person or a process can change: a missing input, a missing check, an
unclear rule. Usually three to five steps; the number is not the point,
the stop is: the method asks until the root cause is reached [S21005].

Example (invented): Hessa Dates & Gifts, a 12-card Ramadan set, six cards
show the price as "AED 85" where the sheet says "AED 58".
1. Why? The price was typed from a voice note.
2. Why? The sheet was not in the template; the template held a sample
   price.
3. Why? The sample price was never marked as a placeholder.
4. Why? The template had no placeholder style, so a sample looked final.
Cause: no placeholder convention in the template. Cure: the template shows
placeholders in an obvious style, and prices come from the sheet field.
The first answer ("typing slip") stops one step too early and cures
nothing.

Depart when: the chain leaves your remit (the client changed the brief
late). Stop and record "cause outside the studio's control: brief changed
after sign-off", and cure by the request-routing rule instead.

Trap: stopping at a person. "The designer was careless" is never a root
cause; ask what let a careless slip reach the client.

## 4. Cause map for creative work

Use a fishbone of six branches to make sure no branch was skipped. The
classic form groups causes under materials, methods, equipment,
environment and people [S21004]; the six here are the pack's own
adaptation for creative work [judgment]:

- Brief: unclear, late, changed, silent on a point.
- Reference: wrong, low quality, absent, not the signed version.
- Method: model or tool choice, prompt, template, settings.
- People: skill, load, handoff, language.
- Check: which check was meant to catch it and why it did not.
- Material: fonts, licensed assets, source files, client copy.

Done when: each branch has a line, even if the line is "no evidence".

## 5. The escape question

For every critical or major found late, ask which earlier check should
have caught it and why it did not. The answers fall in four buckets:
no check existed; a check existed and was skipped; a check existed and
could not see it (the wrong tool); a check saw it and the note was lost.
The cure for each is different: add a row, make the row compulsory, change
the tool or the sample, fix the hand-off. An escape table with counts per
bucket, kept for a quarter, shows where to spend effort [judgment].

## 6. Three actions, kept apart

- Containment: stop the bad item reaching the client now.
- Correction: fix this item.
- Prevention: change the cause so the defect does not return.
Many records stop at correction. A root-cause record names all three, an
owner and a date for each; prevention without an owner is a wish.

## 7. Choosing

- **One defect, one asset:** the eight-field record and the cure. A five
  whys is overkill.
- **The same code in three assets or two rounds:** a five whys on the
  repeat, and a Pareto of the batch.
- **A batch with many different codes:** Pareto first, then the cause map
  on the top two; do not chase the long tail.
- **A late critical (found after the client saw it):** the escape question
  and the three actions, with the client's own words quoted exactly.
- **A pattern across clients:** the escape table over a quarter; this goes
  to the operations manager for a rule change, not to a single maker.
- Rejected here: ranking defects by who made them. Counting by person
  hides process causes and teaches people to hide faults.
