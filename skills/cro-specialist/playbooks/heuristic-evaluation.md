# Playbook: expert heuristic review of a page or flow

Trigger: no traffic or recordings, a quick read is needed before
research, or a build is about to launch. Output: a ranked list of
usability problems, graded C (expert opinion) until users or data
confirm them. Effort: 3 to 5 hours for one flow, two languages.

An expert review finds friction analytics cannot show; it cannot say
how much it costs. Nielsen's ten heuristics are the usual set
[S101]. A single reviewer misses problems; three to five reviewers
working alone find far more, so where only the agent reviews, say so
and label the list "one reviewer" [S101].

## Steps

1. Scope: pages, task, device, language. Choose the money path.
2. Pick the heuristics: Nielsen's ten for the base [S101]; add the
   [accessibility rows](../frameworks/accessibility-for-conversion.md),
   [form evidence](../frameworks/form-design-evidence.md), and
   [Arabic defects](arabic-reader-review.md) when relevant.
3. Walk the task as the visitor, on a phone first. Do it twice: once
   to get the picture, once to log.
4. Log each problem: place, heuristic broken, what happens, evidence
   (screenshot, `site_look` reading, recording), severity 1 to 4.
5. Where two people can review, each reviews alone, then merge
   [S101]. A second reviewer can be the web-developer or `task-visitor`
   runs.
6. Merge, de-duplicate, rank by severity and by whether the money
   path is blocked.
7. Convert each to a hypothesis or a defect: a defect (broken link,
   unreadable contrast) ships; a preference goes to the backlog with
   an ICE score and its grade ([backlog](hypotheses-and-backlog.md)).
8. Pair with research: test the top five with task-visitor runs (no
   recruiting)
   ([usability tests](usability-tests-and-interviews.md)).

## What to look at first on a UAE page

- First screen on 360 px: promise, proof, action visible.
- The WhatsApp and call routes: labelled, working, pre-filled.
- Phone field: accepts +971; correct keyboard.
- Price, VAT and delivery shown before commitment.
- Arabic page: separate, mirrored, correct numerals.
- Cookie banner and chat widget not covering the action.
- Error messages: visible, specific, constructive [S100].

## Failure modes

- Opinion presented as fact. Catch: grade C and a count of reviewers.
- Style preferences listed as defects. Catch: each item names the
  heuristic or the criterion.
- A list of fifty equal items. Catch: severity rank and a top five.

## Worked example (fictional)

Daleel Home Care's quote form, one reviewer. Eleven problems logged;
three severity 4: phone rejects +971, shipping-style hidden call-out
fee shown only after submit, no confirmation of reply time. Defects go
to the web-developer; the call-out fee is a price-wording matter for
the performance-lead and the client's signer; the form order becomes
a test only if traffic allows.
