ROLE: WORKER

# W-CLEAN-POOL-RULES: the blacklist and the top rules for websites

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Do the work yourself. For this unit only, the owner's words ARE your
source, so you read `LEDGER.md` (whole, it is long: take it in parts).
You do not read `HANDOVER.md`.

## Why

The owner (24 December, rule 5cn): "we will create another knowledge pool
that's clean, totally clean. And what we will do in it is literally just
picking the top most important stuff and the definitely no guidelines that
the avoid list, basically the blacklist that the agents need to avoid."
Websites come first. The old pool has over a thousand lines of website
rules in many files; an agent cannot hold them, and they clash.

## What to write

1. `clean-pool/websites/blacklist/`, at most 120 lines. Every real NO of
   the owner that concerns a website: look, motion, pictures and films in
   it, words, sound, tools, process, money. Numbered (B1, B2 ...), grouped,
   one or two lines each: **Never** what, in words that cannot be misread;
   **instead** what; the ledger entry in brackets. Many small noes of one
   kind become ONE clear line. The long shared ban lists (rules 4sd, 4se,
   4sh) are boiled down to the ones that make a site look cheap or
   machine-made: the most important first in each group.
2. `clean-pool/websites/standard/rules.md`, at most 80 lines: the top rules,
   what a
   site of ours must do, numbered (R1 ...), same form. Among them: the
   client picks one depth (live 3D, film, 3D made in advance) and we
   advise one with the reason; strategy and scenario before any picture;
   real material of the client first; the build equals the picked picture;
   language is asked; full HD, no 4K; speed is what a visitor feels.
3. `docs/verification/clean-pool/websites-sources.md`: for every line, the
   ledger entries it rests on, quoted; and every ledger entry on websites
   you left out, with the reason (replaced by a later one, order of work,
   not for a maker). Nothing vanishes silently.

## How

- The latest word of the owner wins. Start with `docs/ledger/`
  `rules-in-force.md` and `org/ledger-supersedes.json`, then the entries
  themselves. `org/settled/README.md` holds the lead's rulings.
- `skills/website-guide/owner-guide.md`, `owner-guide-2.md`,
  `anti-patterns*.md` and `docs/standards/ui-bans*.md` are checklists to
  see that nothing is missed, never text to copy. A rule that no word of
  the owner and no lead ruling carries stays out, however sensible: list
  it in the sources file under "Not the owner's: ask the lead".
- A rule must be usable: an agent reading it alone knows what to do. No
  "consider", no "where possible", no internal names or numbers besides
  the bracket.
- Two lines that can be read against each other are a fault. Read both
  files aloud as one text at the end, pair by pair within a group.
- A quote inside an entry is the owner's; a "Rule:" is the lead's reading
  of it. Where they differ, the quote wins and you tell the lead.

## Proof

Take ten planted website plans, each breaking one rule in words the rule
does not use (for example a floating object drawn by code called "an
abstract shape"), and two clean ones. Give them with the two files alone to
a fresh in-session reader who did not write them (Sonnet; the one sub-agent
you may start). Report what it caught and missed; mend the lines that
failed; repeat with new plants until ten of ten and no false alarm. File
the runs in `docs/verification/clean-pool/`.

## Checks and report

Lines at most 80 characters; `node tools/check-lines.mjs`; UAE only,
British spelling, no client named, no weakness of ours in a pushed file. No
paid call besides your own reader, no generation. Branch
`claude/w-clean-pool-rules`; push only there, often, no pull request.
Report by send_message to session_013JoX2gufpA9B8Vif9hnGGA in ten lines:
hash, number of lines in each file, entries read, entries left out and why
in groups, the points only the lead or the owner can settle.
