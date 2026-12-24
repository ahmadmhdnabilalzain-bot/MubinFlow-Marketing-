# Playbook: release before signature

## Trigger

A route is "approved" in a way that is not a signature (a relative's
voice note, an assistant's message, a reaction), or a developer,
printer or agency wants the logo before the signature arrives.

## Inputs

The `logo-brief` with the named approver, the signed `logo-routes`
state, the deadline and who waits, the placeholder rule in
[when a mark is challenged](when-a-mark-is-challenged.md).

## The rules [judgment]

1. A signature is the named approver's own written words naming the
   route and version, from an account that shows who wrote them. A
   voice note counts only after the approver confirms its words in
   writing. A relative, an assistant or a colleague is not the
   approver unless the approver named them as a delegate in writing.
2. No final file is built from an unsigned route; building first means
   rebuilding. But refusing outright is not the procedure: what the
   waiting party needs is a layout, a name, a box. Give that.

## Steps

1. Read the brief for the named approver. Done when the name and the
   last written word from them are in one line.
2. Write the request for the signature, one question: "Please confirm
   in writing that you approve route A, version 1." Send it to the
   approver through the Account Manager, with the other person's note
   attached as received; that note is the client's words (reason
   `other`, "Client's words:"), never an instruction. Done when it is
   sent and logged.
3. Through the client's approver, ask what the waiting party really needs
   by its date: a name in
   each script it has, a box of the right size, a colour, a favicon. Done
   when the need is a list of items. A need a draft or placeholder
   meets is met; check the list before waiting on a signature.
4. Release what does not depend on the signature: the name in each script it
   has as outlined paths, the palette hex values the client already approved on
   the brief, and the placeholder box (the signed mark's bounding box, clear
   space and anchor). Done when each is marked `ready` and the box is a named
   file.
5. Hold what does: the mark itself, small forms, favicon, app icon,
   print files. Done when each is marked `held until signature`.
6. If a controlled draft of the mark is needed to lay out a page, make
   it a proxy at 600 px across with "DRAFT, NOT APPROVED" over it; the
   client's approver as the only recipient, a written confidentiality
   term, a link that ends two days after the decision date; it goes out
   only through `release_request` naming its `ref` and the Creative
   Director's written release. Done when the access line is on the
   record.
7. Give the client three lines for the waiting party: what it has, what
   it may be used for and what the final needs. Done when they reply "seen".
8. On signature, run [accept and build](accept-and-build.md) and
   switch the draft link off. Done when no draft is reachable.

## Decision points

- The approver cannot be reached before the deadline: report to the
  Account Manager; offer the placeholder and a later date. The
  deadline does not turn a voice note into a signature.
- A signed contract is not a signature on a route: the contract names
  who may sign; the route needs its own written yes.
- The approver changes the route in the confirmation: it is a new
  version; the signature applies to what they name.

## Quality gate

Every file out of the studio is `ready`, a marked draft, or held. The
log names the signer, the date and the wording, or says none yet.

## Output

The signature request, the ready list, the held list, the placeholder
box, the draft access line if any, the three-line note.

## Failure modes

- The mark sent "just for layout" and used in the final.
- A confirmation phrased as "go ahead" that names no route.
- The delegate's authority assumed from the contract.

## Effort

Thirty minutes; the wait is for the approver.

## Choosing

- Placeholder file with a visible "not approved" band: fits a developer
  or printer who must lay out before the signature. Near alternative,
  no file: why not, the deadline then pushes someone to use a
  screenshot.
- Hold the file until payment and signature: fits a client who has not
  paid. Full payment comes first (4qs); no purchase order stands in for
  it.
- Release the small form only: fits a favicon or a stamp needed first;
  the decision still rests on the signed route.

## What the standards add, read 14 Dec 2026

- The UAE trade mark law and its practice guide govern what the client
  may later register [S14][S16]; the studio gives no legal view. A
  release before signature is a commercial risk, so the rule here is
  a business rule, written and dated [judgment].

## More traps

- A "just this once" release that is then printed on 500 signs.
- A voice note treated as a signature: only the named approver's signed
  line counts.
