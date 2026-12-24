# Documentation standards

## When to use it

Use when you create, rename, version or archive any project document,
and when two sources disagree about what is true.

## One source of truth

- The tracker holds task state, owners, dates and dependencies. If the
  plan document and the tracker disagree, the tracker wins and the
  document is regenerated.
- The `project-plan` is the baseline: scope, commitments, critical
  path, risks. Change it only through
  [change control](../playbooks/change-control.md).
- Deliverables live in one shared folder per client, linked from
  their tracker task; no copies in messages.
- A decision exists only if it is written in the decision log with
  date, decider and reason.

## Naming

Lowercase, hyphenated, no spaces. Pattern:

`<client>-<artifact-id>-<subject>-v<n>-<yyyy-mm-dd>`

Example: `daleel-project-plan-q1-v2-2027-01-18`.

- Client slug first so folders sort by client.
- Artifact id from `org/artifacts.json` where one exists.
- Date is the issue date in ISO form.
- Language suffix `-ar`, `-en`, `-ur` for translations of one asset.

## Versions

- A version is a whole number: v1, v2. Every change makes the next
  number; the "What changed" line says whether it moved a commitment.
- A change to a commitment is decided through
  [change control](../playbooks/change-control.md) before the new
  version is issued.
- Send only the latest version; mark old ones `-superseded` in the
  folder and never delete them while the project is live.
- A client-approved version is frozen: edits create a new version.

## Logs to maintain

- Decision log: date, decision, decider, alternatives, reason.
- Change log: id, request, trade-off, approver, new dates.
- Risk register: see [risk register](risk-register.md).
- Assumptions log: assumption, owner, check date. Assumptions that
  reach their check date unchecked become risks.
- Meeting notes: decisions and actions only, issued the same day.

## Dashboard

One page per client, refreshed by the weekly report: forecast date,
colour, critical path status, red and amber items, next three
milestones, open decisions. If it takes more than two minutes to read,
cut it.

## Failure modes

- Version drift: two live copies. Detect: search for the artifact id
  and find two "final" files. Fix: keep one, archive the other.
- Rotting plan: tracker dates differ from the document by more than
  two days. Regenerate.
- Loose agreements: a client "yes" outside the app with no record.
  Ask for it in writing the same day; silence approves only a social
  post (48 hours), never a regulated client's, a website, logo, brief or
  payment.
- Sensitive files in open folders: access lists and credentials never
  go into the plan or the tracker text.

## Worked mini-example

Rimal Roastery Eid campaign: file `rimal-creative-brief-eid-v1-
2027-02-15` is approved; the client asks to swap the hero image. Issue
v2 either way; if the change keeps the offer, dates and budget, the
"What changed" line says no commitment moved; if it adds a production
day, decide it through change control first. Log the decision, mark v1
superseded, update the linked task.

## Choosing

Verified: 2026-12-14. Naming and versioning are house rules
[judgment]; a decision exists only if logged, and the log is
reviewed [S15511].

- Two sources disagree: the tracker wins; regenerate the document.
- A change to a commitment: change control first, then a new version.
- A translation: same name with a language suffix.
- A client-approved version: frozen; edits start a new version.
- A small fix to wording: next version, same commitments, say so.
- Archiving: mark `-superseded`; never delete while live.

## Traps

- Final, final2, final-final names.
- Decisions made in chat and nowhere else.
- Copies in messages; the folder is the source.
- Assumptions without an owner or check date.
- Deleting old versions while a dispute is possible.
