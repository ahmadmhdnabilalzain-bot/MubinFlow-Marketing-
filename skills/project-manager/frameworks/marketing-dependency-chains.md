# Marketing dependency chains

## When to use it

Use when drawing the links in a plan. These are the chains that recur
in agency work. Copy the chain, then delete what the project does not
need; never invent links from nothing. The order of strategy documents
is fixed (data in `org/lifecycle/strategy.json`): `measurement-plan` v1,
`research-dossier`, `marketing-strategy`, its reviews and sign-off, the
managing director's approval when the strategy is major, client
approval, `budget-allocation`, `measurement-plan` v2, `roadmap-90d`,
`content-pillars`, then the `project-plan`.

Artifact ids are in `org/artifacts.json`; owners are in `org/org.json`.

## 1. Creative chain

`creative-brief` (creative-director) -> `creative-direction` ->
`copy-deliverable` (copywriter, signed by creative-director) ->
`design-deliverable` (graphic-designer, signed by creative-director) ->
Account Manager review -> client approval -> trafficking.

- Design waits for copy only when the asset carries copy; an asset
  without copy (a photograph, a logo) skips that link. Where the design
  does carry copy, layout may start on the approved outline with a
  stated lag of one day [judgment]; ask the Creative Director.
- Each language the client chose (5bf) is a separate task with the same
  predecessors. Arabic is not a translation step at the end; it adds
  review and right-to-left layout work [judgment].
- Sign-off risk sits on the Creative Director: that agent signs most
  production artifacts, so check that agent's queue each Monday
  ([capacity and flow](capacity-and-flow.md)).

## 2. Tracking before spend

`measurement-plan` v2 (marketing-analyst, written after the strategy
and the budget allocation) -> tracking build (web-developer or analyst)
-> tracking test -> `campaign-build` goes live.

- Rule: no paid spend starts until the tracking test is signed. If the
  client forces a start, record the data gap in the risk register and
  the report; the spend before the test cannot be attributed.
- Tracking tests need real events: schedule the test a day before
  launch, not on launch day.

## 3. Paid media chain

`marketing-strategy` signed off and client approved ->
`budget-allocation` (performance-lead; signed off by the managing
director) -> `paid-media-plan` (ppc-specialist; also needs the
`keyword-map` for a search campaign) -> `campaign-build` (needs copy;
design only when the campaign uses image or video assets; the keyword
map only for a search campaign) -> platform ad review -> launch ->
first optimisation window.

- The order is fixed: the budget allocation comes before the paid
  media plan, because the plan is built inside the allocation.
- Ad platform review is outside your control and normally short;
  plan one working day and keep the two-day calendar buffer
  ([critical path and buffers](critical-path-and-buffers.md)).
- Do not schedule the first optimisation before the learning window
  the specialist names; ask the PPC Specialist for it, do not guess.

## 4. Site and landing-page chain

`cro-audit` (only when the page replaces or changes an existing page)
-> `landing-page-spec` (cro-specialist; also needs the
`optimisation-plan`) -> copy and design for the page ->
`landing-page-build` (web-developer; also needs `measurement-plan`) ->
`qa-report`
(web-developer, signed by operations-manager) -> tracking test ->
client approval -> publish.

- The page cannot go live before ad campaigns point to it; and
  campaigns cannot launch before the page is live. Resolve by
  the client publishing from the zip first, then the campaign launching the
  same day.

## 5. Regulated advertising chain

Content -> regulated-sector claim review by the client's authorised
person (for Sahaab Skin Clinic: Dr Reem) -> permit or licence filing
-> permit number on the material -> client approval -> trafficking.

- The permit is a hard predecessor to publishing, not to production.
  Produce while the filing runs, but do not start paid distribution.
- Filing durations are published by the regulator; take the published
  figure and add a buffer ([UAE](../uae.md)).
- Any content change after approval resets the filing step; treat a
  change as a new filing task.
- A film and a still are separate items, each filed and numbered on
  its own: plan one filing task per format, never one for the "ad".
  A film may clear while its stills wait, or the reverse; the post
  date follows the later of the two for each placement.
- A price, offer, payment plan or claim that changes after filing
  refiles that item: new filing task, its lead time again, new number
  on the material. Put the price list first in the chain with a client
  owner, a due date and a stop rule, and re-run the date the day it is
  late ([client input chasing](../playbooks/client-input-chasing.md)).
- Generated clips are re-run only for the failed items (see
  [budget](budget-and-commercials.md)); a re-run is a new version, so
  it refiles if the filed film changes.

## 6. Creator posts: the permit gate

Advice only: not a service we sell (until talent signs up).

The permit gates posting only. The creator brief, the script, the shoot
and the client's approval of the copy all go ahead while the permit is
being filed; only the posting task waits.

Two chains run side by side and meet at posting:

- Production: creator brief -> script and draft -> client approval of
  the copy -> ready to post.
- Permit: permit filed -> permit number and validity on file, matched to
  the posting account.

Posting needs both. The permit is a hard predecessor to posting for
every creator: no date is set on the posting task until the number is
on file, and the plan marks the post "provisional". Never hold the
creator brief, or the creator's start, for the permit: that wastes the
lead time the filing already needs. Lead times and the creator rules:
[UAE](../uae.md) and the compliance pack.

## 7. Content calendar chain

`content-pillars` -> `content-calendar` (social-media-manager, signed
by account-manager) -> copy and design -> approvals -> scheduling ->
`publishing-log`.

- Plan production two weeks ahead of publish dates in normal weeks, and
  three weeks ahead of Ramadan and Eid periods when approvals slow
  [judgment].

## 8. Client-supplied inputs

Access, logos, photographs, price lists, medical or legal sign-off:
each is a task owned by the client, run by the Account Manager, with a
due date and a stop rule
([client input chasing](../playbooks/client-input-chasing.md)).
Link every dependent task to it so the plan moves when the input does.

## 9. Email chain

Advice only: not a service we sell.

`lifecycle-map` (crm-email-specialist) -> `copy-deliverable` ->
`email-campaign`; add `design-deliverable` before the campaign only
when the email carries designed assets. The campaign needs the
`measurement-plan` for its tracking.

## Worked mini-example

Rimal Roastery Eid gifting campaign, launch Friday 5 March 2027 (date
for illustration). Chain: brief (2d) -> copy + design in parallel (4d)
-> sign-offs (1d) -> client approval (3d) -> paid build (3d) -> ad
review (1d) -> launch. Tracking test needs the new gift-box product
page, so the page build (6d) feeds both the tracking test and the
paid build. Critical path = brief 2 + design 4 + sign-off 1 + client 3
+ build 3 + review 1 = 14 working days. Add the 2-day calendar buffer
before a fixed date: 16 working days. Count back from the launch date,
skipping weekends and any announced holiday, to find the latest start.

## Choosing

Verified: 2026-12-14. Chains are house sequences from `org/lifecycle`
and `org/artifacts.json` [judgment]; tracking before spend is the
rule that protects attribution.

- Paid or email in the plan: chain 2 first; no spend before the
  tracking test is signed.
- A new brand or site: creative chain, with each chosen language as a
  parallel task, not a last step.
- A client forcing a start: record the data gap in the risk register
  and in the report; spend before the test cannot be attributed.
- Content-only plan: the creative chain and the calendar; skip
  tracking.
- Regulated claims: add the compliance read before client approval.

## Traps

- Inventing links the project does not need; delete, never add.
- Chaining design behind copy when the asset has no copy.
- One signer on every artifact; watch the queue each Monday.
- Treating Arabic as a final translation step.
- Missing the hour-level lag between approval and trafficking.
