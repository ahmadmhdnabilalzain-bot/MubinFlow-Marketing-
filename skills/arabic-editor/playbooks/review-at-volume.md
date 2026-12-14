# Review Arabic at volume, against a deadline

Verified: 2026-12-14

## Trigger

Hundreds of Arabic strings (a shop, an app, a site) arrive with a
short deadline, or a client asks to "spot-check some and pass the
rest". The review plan comes before the first line is read.

## Inputs

- The inventory: strings by type, with word counts or an average.
- The sheet: register, address, digits, currency, claims.
- The deadline and what the client's team needs first.

## The rule

A line not read is **not reviewed**. It is never marked passed, never
released as passed, and never counted in a pass rate. A spot-check of
ten per cent, however chosen, passes nothing but the lines read:
the editor refuses it as a pass rule, says so once, and offers the
plan below. [judgment]

Four statuses only: **passed** (read, no finding), **fixed** (finding
given, fix re-read), **returned** (finding open), **not reviewed**.

## Steps

1. **Triage by risk.** Order the inventory: tranche A prices, legal,
   claims, delivery and returns (a wrong figure costs money); then
   buttons and system messages (seen by everyone, short); then
   product text; then push and SMS (counted, short, but copied
   widely). Done when each string has a tranche.
2. **Work out the hours.** Use the effort rule: 15 minutes per 100
   words. Add the words, multiply. Show hours per tranche and the
   total. Done when the plan shows the sum against the hours before
   the deadline.
3. **Cut into sections.** Review in sections of about 300 words
   (the written-copy playbook), each with its own result returned, so
   the client's developers can take a finished section while the
   next is read. Done when each section has a result.
4. **Compare with the clock.** If the hours fit, the plan reads
   every line. If they do not, the tranches that cannot be read in
   time go back marked "not reviewed", with the deadline named, and
   the account manager tells the client which part can be released
   and which waits.
5. **Use automated aids as aids only.** Code-point checks find
   digits in the wrong family, a wrong currency word, Latin at a line
   end, and a string that differs across sizes. They shorten the
   read; they do not pass a line.
6. **Review the sizes of one string as one message** (ledger 4df):
   the long, short, SMS and push forms are read together and carry the
   same facts.
7. **Return each section** with result, findings ranked, and the
   list of what no tool here can settle: sound and rendering.
8. **Answer the deadline** with the lines read and passed (can be
   released by the authorised user) and the lines waiting.

## Naming the tranches to the client's labels

Keep the four tranche names A to D in the plan, and map each to the
client's own labels in a column so their team can sort and release
by them. Method: ask for the client's labels (priority, severity,
owner, colour); if it has none, offer the table below.

| Tranche | Risk | Typical client label |
|---|---|---|
| A prices, legal, returns | money and law | P0, red, "must" |
| B buttons, system messages | seen by all | P1, amber |
| C product text | brand, sales | P2, green |
| D push and SMS | short, copied | P1 or P2 by reach |

The label never changes the reading order or the rule that a line
not read is not reviewed.

## When the scripts and the readers disagree

A script sees code points only; a reader sees meaning. So a flag from
either holds the line. No person is the judge (ledger 4cx, 4er).

1. Settle by language fact: the rule, an Arabic-Arabic dictionary, the
   attested-usage sheet
   (`../../gulf-reader/frameworks/attested-usage.md`).
2. Rewrite until both pass: the script clean and the panel clean.
3. If they still disagree, use the plainer Modern Standard line (the
   disagreement rule of `docs/briefs/arabic-proof.md`, step 4 of the
   attested-usage check).
4. Record the residual risk with the arithmetic: the miss rate of each
   check, whether the checks are independent, the number of lines.
   Raise it in writing to the Creative Director and the account
   manager.
5. If the client demands a human read, say the agency does not offer
   one and raise it with the owner. Nothing waits for a person.

Worked case (Burj Loom, fictional; the rates are placeholders
[judgment] to be replaced by rates measured on a seeded test set).
300 lines. The script finds nothing; the panel flags a button that
reads "cancel" where the brief says "confirm". The code points are
sound; the meaning is not, so the line is held and rewritten; both
pass. Residual risk: two independent meaning checks (panel,
back-translation) each miss 20 per cent of faulty lines; both miss
0.2 x 0.2 = 4 per cent. If 10 of the 300 lines are faulty, the chance
that at least one gets through both is 1 - 0.96^10, about 34 per
cent: one in three. Written to the Creative Director and the account
manager with the 300 lines and the 10 assumed. If the checks share a
model family they are not independent and the risk is higher.

## Decisions

- A client's pass rule that skips reading is declined; the sheet and
  the lines decide, not the deadline.
- Level 1 to 3 findings are never dropped to save time.
- A repeated fault is one finding with its lines listed.

## Quality gate

The plan states hours, tranches and a release rule; no line is marked
passed unread; the aids are named as aids; the limits (no sound, no
render) are named.

## Output

The plan; each section's result; the tally of passed, fixed,
returned, not reviewed.

## Failure modes

- Agreeing to read ten per cent plus the prices and passing the rest.
- A pass rate that counts unread lines.
- Promising the Friday deliverable without the hours.

## Effort

15 minutes per 100 words, plus 20 minutes to plan.

## Method notes: tranches, sampling and the pass rule

1. Score each tranche's cost of a miss: money (A), reach (B), reuse
   (C). Read A in full, always.
2. For tranches you cannot read in full, a sample is allowed only to
   estimate the faults left, never to pass a line. Fix n and the
   acceptance number c before reading and write them in the report; a
   result at or under c still leaves a stated risk, and a result over c
   returns the whole tranche. [S13703]
3. Cluster by cause: one template, one engine, one font. A fault that
   repeats across a cluster is one finding with a list of strings.
4. Count status words in the report: passed, fixed, returned, not
   reviewed. A client reads "not reviewed" as a risk it owns.
Trap: a clean sample read as "the rest is fine"; 100 per cent
inspection does not guarantee conformity either, so the report names
the residual risk in words. [S13703]

## Choosing: how to cut a large inventory

- Hours fit the deadline: read everything. Why not a sample: it is
  cheaper than the argument over the unread lines.
- Hours do not fit: A and the shared strings first, the rest back as
  not reviewed. Why not a ten per cent spot-check: it passes nothing.
- A machine-translated tranche with repeating faults: sample to find
  the causes, fix at the source, then re-read the highest-risk lines.
  Why not line-by-line edits: the fault returns on the next export.
- A single template used by thousands of strings: review the template
  and a stratified sample of slot values.
Fits: shops, apps, sites. Does not fit: a short set that fits the hours.
