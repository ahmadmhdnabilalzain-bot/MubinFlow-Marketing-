# Pre-flight checklist

Verified: 2026-12-14
Run before every attempt, the first included. Every item passes or
fails on evidence. If an item cannot be checked the answer is
"cannot check": stop. A failed item is fixed before submission; a
submission that spends an attempt on an unfixed item is the loss the
rule exists to prevent. Never "submit to see".

## A. The plan and the budget

1. The plan was told, before any call: the pieces, the steps of each,
   the worst-case number of paid calls (two per step) and each
   piece's estimate. Evidence: the sheet's budget lines
   (request-sheet.md).
2. The worst case fits twice the estimate. If not, the route is
   changed before the first call.
3. This is attempt 1 or 2 of a step that the header lists, never 3;
   the spend so far is written; a retry would not pass twice the
   estimate. No estimate in the brief: stop and ask the host. Two
   failed or refused calls on the step: stop and `escalate` to your
   manager (the managing director decides).

## A2. The route and the references

- The route table is filled with measured `exists` values and the
  route follows route-decision.md: a reason of the job, and the
  craft list met on that route. With no usable picture of the
  client's product, the piece is held and the client asked for pictures.
- The reference sheet exists (reference-method.md) with observed, not
  remembered, entries.
- For any product shot, product-fidelity.md's pre-flight passes.
- For any film or picture of a person, the prepared list of
  film-method.md is on file.

## B. The brief and the claim

4. The brief names the piece, destination, language and use.
5. The claim is true and approved; no generated picture proves a
   claim (never-in-a-request.md).
6. A real person has a consent record id on file. Missing: stop. A real
   voice is never cloned.
7. The piece is not one the template route can do (fallbacks.md).
   Evidence: one line saying why generation is needed.

## C. Route, model and parameters

8. Route chosen: plate and composite, client photo, or still then motion
   (never text only); the shot does not hit two of the weaknesses
   in choosing-models.md.
9. Parameters come from the host's list for the model, or from
   model-parameters.md with "pack, <its Verified date>" written on
   the sheet. Field names match that list.
10. Every field with a costly default is set explicitly: tier or
    mode, resolution, quality, sound, batch (always 1), duration,
    model id.

## D. References and files

11. Every reference the model takes is attached, and each is a
    public HTTPS URL given by the host for a stored file. The agent
    uploaded nothing itself.
12. Each reference passes its quality check (references-consistency.md)
    with measured evidence; absent: "reference not measured", stop.
13. No stranger's face, trade mark or text in a reference.

## E. Size and length

14. Aspect, resolution and length are the smallest that serve, taken
    from `skills/platform-specs/delivery-ceilings.md`; the
    destination is named on the sheet.
15. Length is within the model's range (model-parameters.md).
16. For video, the start image is at the clip's own shape and shows
    everything the clip will move.

## F. The request text

17. The order follows the chosen model's guide; every element is
    present or deliberately empty.
18. No text, logo, lettering, brand or artist name; no quoted speech
    in a picture request (a film line: muse-prompting.md, rule 6);
    clean space asked for positively; exclusions use the family's own
    wording or none (never-in-a-request.md).
19. One moment, one camera move, slow action (video).
20. No exact colours, no exact counts.
21. Nothing the provider refuses; edge topics asked of your manager.
22. Speech: figures as words, normalisation set, names in a
    dictionary or IPA, length checked against the slot
    (voice-arabic.md).

## G. The record

23. The sheet is open with the attempt number, parameters, request
    text, references, a one-line expected result, and the list of
    viewer or panel items the judging will need; whether a viewer's
    report is available is written.
24. A new idempotency key is set for this attempt (attempt-budget.md).
25. For attempt 2: the failure cause and the one change are written
    (second-attempt.md).

## Result

Pass: all 25 pass or are not applicable with a reason. Any failure:
fix it, or stop and take the fallback.

## Choosing

- Run the whole list before the first attempt of a step and the rows
  that changed before the second; a row that cannot be checked stops
  the step, it is not skipped.
- A short, cheap request (one still) still runs rows A to D: the cost
  of the list is minutes, the cost of a wasted attempt is the budget.
- Row 9 reads "host list" when the host supplied one and "pack" with
  the date of model-parameters.md otherwise; a pack date older than
  the file's Verified line is stale, so stop and ask for the host list.
- Where two rows seem to conflict (smallest size against a 4K ask), a
  film stays at 1080p or 720p and the sheet says why.
- Never "submit to see": a failed row fixed after the call is a spent
  attempt.
