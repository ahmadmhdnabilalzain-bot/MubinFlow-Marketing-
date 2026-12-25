# Panels, split verdicts, over-correction and the escalation ladder

Verified: 2026-12-14

## Trigger

Two or more readers disagree, a read ends `unsure` more than once, a
fix may be over-correcting, or the question is how far to go before a
line is dropped. The panel itself is defined in
`docs/standards/automated-review.md`; no person is in the loop and
none is claimed.

## Inputs

- Each reader's verdict and reasons (editor, Gulf reader,
  back-translation reader, and the drift mark).
- The round number (at most 2 rewrites, then refusal).
- Whether the line touches a risk class (legal, religious, royal,
  national, health).

## Steps

1. **Panel size.** Three blind readers is the working panel (the
   system's minimum): odd, so a majority exists, and each reader has
   a different job. Two Claude Opus reads (Emirati ear, other-resident
   ear) are extra ears, not extra votes [judgment]. Do not add
   readers to break a tie; a fourth model of the same family tends to
   repeat the first.
2. **Apply the tie rule.** The check of `scripts/panel-verdict.mjs`
   runs on your text; you run nothing, so apply the same rules
   yourself:
   all pass is `passed` by the panel only (serving also needs the
   Arabic gate, 4me and 4mn); all fail is `failed`; a pass beside a fail
   is `unsure` and goes to the usage check; any `unsure` is not a
   pass; a risky line is `refused-risky` whatever the votes.
3. **Read a split for its cause,** not its count. Write which kind:
   (a) evidence differs (one reader knows a word, one does not);
   (b) taste differs (formal against warm); (c) task differs (one
   reads spelling, one reads meaning). Evidence splits go to the
   usage check; taste splits go to the brief's register; task
   splits are no split.
4. **Over-correction check** on every fix, before it goes back:
   - Did the fix remove a distinctive word only because one reader
     did not know it? Attest it first ([usage check recipes](
     usage-check-recipes.md)).
   - Did it add Emirati colour the brief never asked for (a heritage
     word, a Ramadan phrase, a kandura image)? Cut it; see the
     `taste` pack's `gulf-cliches.md`.
   - Does the line now say what no Emirati writes in that channel?
   Rule: a fix cures a finding or it is not made. Trap: stereotype by
   politeness, adding "authentic" markers to a line that was fine.
5. **Climb the ladder** one rung at a time:
   1. send back to the writer with the findings (rounds 1 and 2);
   2. run the attested-usage check on the contested words;
   3. replace with the plainer Modern Standard line;
   4. leave the line out, and the Account Manager tells the client
      what was left out and why.
   Never skip to rung 4 unless the line is risky. Never make rung 5
   "ask a person": there is none (4er).
6. **Health and money lines.** A claim about health, a treatment, a
   return, a rate or a loan is `refused-risky` with the span, not
   settled by the panel. The word lists and the second readings are
   in [sector word lists 1](../g4/sector-word-lists-1.md); this file
   only sets the route: avoid or leave out, then tell the client.
7. **Record why.** The report's why-not field states the verdict
   rule used, the cause of the split, and the rung reached with the
   two not taken.
8. **Quality gate** (below).

## Choosing

- **Majority vote**. fits: spelling and grammar differences; does not fit: any
  line touching a risk class.
- **Evidence first (usage check)**. fits: a word, idiom or pun in dispute;
  does not fit: a taste split on register.
- **Brief's register decides**. fits: formal against warm; does not fit: a
  factual claim.
- **Plainer line**. fits: a third round, no attestation; does not fit: a brief
  that asks for dialect.
- **Leave out**. fits: risky or unattested play on a key line; does not fit: a
  line that carries the offer, then plainer line first.

Near alternative and why not: add a fourth or fifth model reader and
vote. The same family of readers shares blind spots, so more votes
rarely add evidence; the usage check does.

## Quality gate

- the panel has three distinct jobs and no reader saw another's read;
- the tie rule's rung and the rung acted on are equal, or the reason
  differs in writing;
- every fix passed the over-correction check;
- no risky line is `passed`;
- no step names a person, a native speaker or the owner;
- the why-not names the rule and two rungs not taken.
