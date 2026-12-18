ROLE: WORKER

# w-concept-budget: separate repair budgets, one source of names

Branch: claude/keen-hawking-l3f8cw (working tree only; the lead
commits). Report to the lead in this session.

All work here is on the coded flow (`tools/visual-flow.mjs`, its step
loop and order file); nothing is made outside it.

## What the proof run showed

The paid proof of `make website-concept` on a copy of the mubinflow.ae
order (`lab/w-website-concept-2/output-run2.txt`, `review-run2.md`):

1. Maker v1 failed a code gate: it named a product with the wording of
   the client's amendment text ("MubinFlow - Insurance Brokers")
   instead of the suite record's name ("MubinFlow for Insurance
   Brokers"). The order context shows the client's words verbatim
   (right: they are history), but nothing told the maker that the suite
   record is the only source of exact names and statuses.
2. The revision fixed it, the gates passed, then the creative
   director's review asked for three small changes. The step allows
   one revision in all, so a gate slip plus a review point refused the
   whole step. Owner rule 4mq: a fault costs one call, never the run.
3. The refusal text is cut at 900 characters, hiding most reasons.
4. Run 1 failed because the stored concept schema stripped a field;
   the offline tests passed because their scripted submits bypassed
   the store schema.

## Done when

1. **Names.** The maker's rule text (`KEEP_NOTE` in
   `tools/lib/make-concept.mjs`) and the order context
   (`tools/lib/order-context.mjs`) say plainly: the suite record gives
   the exact product names and statuses; the client's words and
   amendment text are history and are never copied as names. The
   order context prints the suite record (`suiteRecordOf`) first,
   labelled as the source of names. Test "4py:" that the context holds
   the record before the amendments.
2. **Budgets.** In the website-concept loop
   (`tools/lib/make-concept-run.mjs`, `loop`): a code-gate fault
   (gates: conceptProblems, conceptLoopProblems, citeProblems,
   keptProblems, benchProblems, suite and live-mark checks) and a
   review that asks for changes each get one revision of their own.
   A gate fault after its revision is spent refuses; a review asking
   changes after its revision is spent refuses. Never more than one
   revision per kind, so at most three maker calls. Tests "4mq:": a
   gate slip then review changes then approval files the document;
   two gate slips refuse; two review asks refuse. Plant each.
3. **Full reasons.** When make refuses, every reason is written in
   full to a file in the job's run folder (find where make writes its
   run records), and the printed refusal names that file. The
   printed text may stay short. Test that a refusal with long reasons
   writes them all.
4. **Offline tests through the store.** The offline website-concept
   flow tests submit their scripted documents through the same store
   path and schema a real run uses (`MarketingWrittenConcept`), not
   around it. Prove it: remove `corrections` from the schema, see the
   offline flow test fail (not only the schema unit test), restore.
5. Add mistake am-16 to `org/mistakes-of-agents.json` (read and
   rewrite with indent=1, ensure_ascii=False, lines within 80): the
   maker copied product names from the client's amendment words; the
   fix files and a test line naming am-16.
6. Checks: `node --test tools/*.test.mjs`, `node
   tools/check-lines.mjs`, `npm run -s gen:check`.

## Out of scope

`packages/` (another worker is changing the council prompt there),
`lab/`, `jobs/`, LEDGER.md, the family file. No paid calls, no
commits. Lines at most 80 characters, functions about 30 lines, files
about 300 (split a file rather than pass it). British spelling. Time
limit 45 minutes.

## Report

Files changed, the plants, check output, anything you could not do.
