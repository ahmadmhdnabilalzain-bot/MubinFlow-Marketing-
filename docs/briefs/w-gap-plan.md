ROLE: WORKER

Standards: docs/standards/judge-standards.md

# Brief: reconcile the audit and plan the gap fixes

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-gap-plan`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 2 hours. Read only,
apart from your two output files.

## Why

Three workers each audited a third of LEDGER.md against the code
(`docs/audit/`, `org/ledger-map/*.json`). Each worker saw only its
own range, so an entry graded "conflict" or "missing" may already
have been replaced by a later entry in another range. The lead needs
one reconciled list and a fix plan of work units whose sets of files
do not overlap.

## Do

1. **Read all 339 rows** in `org/ledger-map/*.json`. For every row
   graded conflict, missing, partial or text only:
   - Search the whole of LEDGER.md for later entries on the same
     subject. Search by key words, not only by ID.
   - If a later entry replaces or narrows the rule, record that.
     Quote the later line, then regrade the row against the later
     rule.
2. **Mark owner calls.** Where the code contradicts the owner and no
   later entry settles it, mark the row "owner call" only if fixing
   it would change what the public sees, spend money, contact
   people or delete data. Every other row is a lead call: the code
   must follow the ledger.
3. **Group the fixes into units.** Group every row still open into
   units of 2 to 4 hours of work for one Sonnet worker. Each unit
   lists:
   - its rows by ID;
   - the files it would change (exact paths, found by grep);
   - the test or check that would prove each rule, and what that
     test must make fail;
   - its live scenario, per LEDGER 4kg.
   No two units may share a file. If two rows need the same file,
   put them in the same unit.
4. **Order the units.** Conflicts and missing rules come first, then
   partial rules in the client path, then text-only rules. Mark the
   units that depend on another unit.
5. **Leave these out:**
   - work already given to running workers: visual-flow (4ku, 4kv,
     4kx, 4kz, 4lb, 4ke website path), usage-ledger (4la),
     client-zero (4ky);
   - search strands (4kw), which is now merged except the product
     line name "SEO and GEO". That rename is a unit, and it is an
     owner call because the public sees it.
   - 4hf, which waits on the owner. List the units that touch it.

## Output

- `docs/audit/gap-reconcile.md`: one row per open item, showing the
  old grade, the new grade, the later entry (if any) and owner call
  or lead call.
- `docs/audit/gap-units.md`: the units, as described above.

Lines must be 80 characters or fewer. Use British spelling. Name no
client.

## Checks

`node tools/check-lines.mjs`.

## Report

The counts after reconciliation, the list of owner calls (one line
each), and the number of units with their names and order.
