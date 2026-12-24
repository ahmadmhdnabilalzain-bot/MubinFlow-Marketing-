# Playbook: pause, cancel and offboard a client

We hold no meetings, calls or visits with clients: read every call, meeting or
visit with a client below as a written message in the client's app or email.

## Trigger

A client says they are leaving, pauses the package, or the paid term
ends (there is no notice period and no auto-renewal). Also when the health score
shows a leave signal and the
managing-director agent decides to prepare a close ([account
health](account-health.md)).
Output: a close pack (the table below) and a final report.

## Why it works this way

Platforms and tool vendors publish how access is granted and removed.
Google Ads lets an administrator invite, edit and revoke users, and
warns that an account with one administrator can lose its tags if
that user goes [S39]. Google Analytics lets an account-level
administrator delete users, and will not let the last administrator
delete themselves [S40]. The lesson for a close: the client must hold
admin on every account before the agency's access is removed, and
each removal is checked afterwards, not assumed. The steps below are
our own order of work [judgment].

## Inputs

The signed contract and scope, the client's message and its date, the
`engagement-log`, open `work-request` and `request-routing` items, the
latest `client-report`, the month position (see
`packages/engine/src/marketing/money-views.ts`), the access list from
onboarding, and the licence record for assets
([compliance](../../compliance/media-access-and-retention.md)).

## Who decides

- The managing-director agent settles anything that changes what the public sees
  under
  a brand, spends money, contacts people, or deletes live
  data or accounts. You prepare the proposal with a recommendation.
- The client decides what they take back, when, and in what format.
- No refund, credit or waived fee exists to offer.

## Steps

1. **Fix the facts and the date.** Quote the contract line, the end of
   the paid term and the last working day. Done when the end date is written,
   with the contract line it comes from.
2. **Hold the tone.** Reply the same day: thank them, confirm the
   date, say you will close cleanly. Never argue or sell in this
   message. Make no retention offer and no discount (4ch). Done when the
   reply is logged.
3. **List open work.** Each live piece, request and new order with
   status: finished, finishing before the end date, stopped. For each
   stopped piece say what is owed and what the client keeps. Done when
   no item is "in progress" without a decision.
4. **Settle the month.** Take the month position: fees invoiced, paid,
   part-paid, media spend, hours used against the pool. State the
   amount due or owed in AED (no VAT is charged), and
   the due date. Done when the figures match the ledger and the
   owner has the proposal for any write-off.
5. **Hand back access, in this order.** List every platform from the
   onboarding access list: ad accounts, analytics, tag manager, pages
   and profiles, search console, domain and hosting, email and CRM,
   booking tools. For each: (a) the client holds admin; (b) the
   agency's own users are removed; (c) the removal is read back from
   the platform's user list [S39] [S40]; (d) date logged. Where the
   agency owns an account (a card on file, a shared login), name it
   and move it to the client's own account. Done when every row shows
   admin held by the client and our access removed.
6. **Return the files.** Brand files, source files, raw footage,
   reports, tracking set-up, creative with its licence record, and
   the content calendar. Say what is the client's under the contract
   and what is the agency's (templates, tools, working notes). Done
   when a list of what was sent and the date is in the close pack.
7. **Close the data.** Contact lists, recordings and meeting notes are
   personal data: return or erase them as the contract and the
   [data protection file](../../compliance/data-protection.md) say,
   and keep only what the law or the contract requires, for the stated
   period [S33] [judgment]. The managing-director agent approves any deletion of
   live
   data, and the client confirms what is theirs. Done when each data set shows
   "returned" or "erased" with a
   date and the retained items state the reason and period.
8. **Write the final report.** Use the `client-report` shape: what
   was done, results against the plan, what is open, what the next
   team should know, one honest page [judgment]. Done when it is
   shown to the client in the app's inbox with the handover list.
9. **Leave the door open.** One short note after the last day: thanks,
   where their files are, how to restart. No chase, no discount.
   Add a review date three months on, for the managing-director agent to decide
   whether
   to contact them.

## Close pack

| Item | State | Date | Evidence |
|---|---|---|---|
| End of paid term | | | contract line |
| Open work | | | engagement-log |
| Month position | | | ledger |
| Access, per platform | | | user list read back |
| Files returned | | | sent list |
| Data returned or erased | | | record |
| Final report shown | | | inbox |

## Decision points

- The client asks to leave mid-month with work in flight: finish what
  is nearly done, stop the rest in writing, and settle pro rata only
  if the contract says so [judgment].
- Payment is overdue: follow the late-payment steps in
  [commercial basics](../frameworks/commercial-basics.md); never hold
  access, files or data back as leverage.
- The client wants the agency to keep running the ads for a short
  period: that is a new order, not part of the close.

## Failure modes

- Removing the agency's access before the client holds admin. Detect:
  the client cannot open the account. Fix: grant admin first, then
  remove.
- A shared login left alive. Detect: a user the client does not know
  in the list. Fix: step 5, row by row.
- Money left vague. Detect: the client asks "what do I owe?". Fix:
  step 4 with a dated figure.
- Data kept "just in case". Detect: no return or erase date. Fix:
  step 7.

## Output

The close pack, the final report and the handover list, shown to the
client in the app's inbox. Offers, credits and deletions of live data
wait for the owner.

## Choosing

- Pause of one to three months: freeze scope, keep access, agree a
  restart date.
- Term ends and client leaves: full close pack and the final report.
- Client leaving with an unpaid invoice: close pack proceeds; the debt
  follows the [chase](../library/g8/chase-payment.md) path.
- Client wants a data deletion: the client confirms what is theirs;
  the managing-director agent approves the deletion of live data.
