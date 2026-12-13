ROLE: WORKER

# E1R3 fix: film-producer

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-film-producer.

Scripts go in `skills/film-producer/scripts/` (new folder), each with a
test next to it. The compliance pack is out of scope: you route to it,
you do not edit it.

## Fixes

F1. Price a booked shoot at the shooter's own price lines plus 20%.
Method (`tools.md`, new section "A shoot", after the worked sum; and
the Price lines of `SKILL.md`):
1. Take the shooter's own price lines for the request: session length,
   per item, extras, travel, an added hour. Add them.
2. The agency price is that sum plus 20% (4gc). Not x 5: x 5 is the
   cost sheet's rule for generation and compute.
3. A change order that adds hours adds the shooter's line plus 20%.
4. Permits, location fees, ad spend and licences are pass-through
   lines at what they cost, no margin (4ch).
5. A service with no set price takes the higher end of three dated
   UAE sources (4fz); write the three dates.
6. Run `scripts/price-lines.mjs <lines.json>`: it takes each line's
   kind (sheet, generated, shoot, pass-through) and returns the price
   per kind and the total.
Example: an invented two-session product shoot for a Fujairah date
farm, plus a mall fee and a generated end card; show every line and
the total. Router: add "shoot", "shooter", "photographer" to the Price
line. Phrase: `shooter's own price lines`.

F2. Prove scope against a budget with stated unit rates.
Method (`playbooks/scope-a-brief-to-the-estimate.md`, new step 7):
1. When the client names a budget and unit rates (a rate per edit
   minute, per shot, per voice read), price the scope at the client's
   rates. Do not decline to put a rate on it.
2. Price every row; sum the rows that are editing and the rows that
   make new media; give each as a share of the budget.
3. Show which rows the client's "just editing" covers and which it does
   not, and what remains after the new media. Label every figure "at
   the client's rates"; the agency price still follows 4ch.
Example: an invented Abu Dhabi clinic brief with one hero film, cut-
downs and new voice lines. Phrase: `price the scope at the client's
rates`.

F3. Quality-check minutes when a package replaces the version rate.
Method (`playbooks/qc-time-and-technical-rejection.md`, Part A step 1):
1. Group files into single versions and packages (a cinema package,
   a broadcast bundle).
2. A package's fixed check replaces the per-version fixed check for
   the files inside it. Count singles x single rate plus packages x
   package rate, never both on the same file.
3. Fix one reading, say it in a line, and keep it through the sum.
4. Run `scripts/qc-minutes.mjs`. Phrase: `package replaces`.
Example: invented, ten social versions and three broadcast bundles.

F4. A draft package before final approval absorbs one rejection.
Method (same playbook, new Part A step 6): when the calendar allows,
send a draft package to the automated technical check (or the
exhibitor's pre-check where offered) before the final is approved;
compute the days with and without one rejection; say who can stop the
release and the hold rule. Phrase: `draft package check`.

F5. A decision rule for a chain whose observed waits exceed the plan.
Method (`playbooks/compress-the-chain.md`, new step 7): fix the rule
today: "if the external answer is not back by day X, release the
digital first or move the dependent date". Compute X from the
deadline, the steps left and the float; show float for the best,
likely and worst waits; never ask the client to wait on silence;
the parallel check starts today. `scripts/trigger-date.mjs` computes
X. Phrase: `decision rule`.

F6. Re-render one changed shot once and insert it.
Method (qc playbook, Part B step 9): render only the changed segment
once, insert it, run every check in parallel on the affected files, fix
a stop time, list the package pieces that must be replaced (supplement,
new composition, new keys, withdrawal of the old), say the agency
pays, hold what cannot be re-checked. Phrase: `segment render`.

F7. Strip location and device data from supplied photos and clips.
Method (`playbooks/write-the-production-plan.md` step 8 and
`checklists/plan-check.md` item 7): every client or staff file loses
GPS, device and serial metadata before upload; read what remains;
write "stripped: yes" in the rights row. Router: new line "staff
photos", "GPS", "metadata" to `../compliance/private-data-in-media.md`.
Phrase: `strip location and device metadata`.

F8. Risk rows a plan always carries.
Method (`checklists/plan-check.md` item 7c, new rows): (a) a generation
fault found late: the 1 / 0.9 line funds one retry, a second failure is
the agency's loss, the row names the fallback; (b) the outdoor midday
work ban dated in `uae-market/calendar-fixed.md`, tied to the
ministry named there, with the indoor or shade plan; (c) summer heat
and dust as a row even for an indoor shoot (load-in, transport).
Phrase: `second failure is the agency's loss`.

F9. A delivery plan names its decisions.
Method (`playbooks/plan-the-deliverables.md`, new steps 10 to 13):
(a) a critical-path column in the task file, naming the chain; (b)
decide the master's size and the protected area for the tall crop
before any cut-down, in the plan, not as an open question; (c) the
price basis of each row (which rule) written, no "to confirm"; (d) an
in-store screen takes a level set on the screen, never a broadcast
loudness figure; (e) a source tag on every figure. Phrase:
`critical path column`.

## Lines to correct

- SKILL.md:45-50: add shoot = shooter's lines + 20% (4gc); free
  revision is on the agency, no revision line (4gg).
- tools.md:69-75: the worked sum stays; "paid first" stays; add that
  x 5 does not apply to a shoot (4gc).
- qc-time-and-technical-rejection.md:55-57 and 91-93: re-approval
  "waits only on a recorded reply" becomes: the client has 48 hours,
  silence is approval (4ft); first preview at least five days before
  the due date.
- plan-the-deliverables.md:60: "the owner's release step" becomes the
  release step of LEDGER 4a; nothing goes to the owner (4gi).
- Any "escalate" or "owner" line the sweep in COMMON.md finds.

## Done when

- F1 to F9: steps, Router words, examples and scripts exist; scripts
  pass two fresh cases each, one an edge case.
- Each stale line above is gone from every `.md` under the pack.
- The landed test, line check, pack check and tool tests pass.
- Report lists the compliance lines you only routed to.
