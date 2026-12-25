# Tool stack governance

Verified: 2026-12-14. Seats, data terms and exit routes are checked from
the vendor's own terms on the day; the personal data basis is
[S15515]. Limits and scores are house rules [judgment].

**Trigger:** a tool request; a renewal in 60 days; a monthly access
review; an unexpected charge; someone leaves; a vendor changes terms
or has an incident.

**Inputs:** tool inventory, invoices and card statements, access logs,
usage data, monthly operations figures.

**Output:** an updated inventory, a decision note (buy, extend,
decline, cancel), and findings in the monthly operations figures.

## Steps

1. Keep the inventory current (fields in
   [tool selection](../frameworks/tool-selection.md)). Done when every
   charge on the card statement matches an inventory row, and every row
   has an owner and backup.
2. New request: run the selection criteria. Done when a decision note
   exists and the Managing Director settled the spend (buying, upgrading or
   cancelling a tool is a release).
3. Access: monthly, use the [access review](../checklists/access-review.md).
   Done when every account maps to a current person or agent.
4. Renewal: 60 days before, pull usage and cost per active user.
   Decide renew, downsize, replace or cancel. Done when the notice
   deadline is in the calendar.
5. Security: two-factor on every tool with client or financial data;
   admins on phishing-resistant methods where supported (see
   [access management](../frameworks/access-management.md)). Done when
   the inventory shows the method per tool.
6. Data: record data classes and region per tool (see uae.md). Done
   when no tool with personal data lacks a data-terms check.
7. Retire: export data, revoke access, cancel, remove from every
   automation, update SOPs. Done when logins fail and no automation
   references the tool.

## Decision points

- Two tools do the same job: keep the one with the API, the data
  terms and more users; retire the other within 60 days.
- A tool is used by one person: it needs a backup user or it goes.
- Free plan used for client work: check data terms and limits before
  renewing it into the stack.
- Price rise over 15 per cent at renewal: compare alternatives
  [judgment].

## Quality gate

No unowned tool; no subscription without a use; no renewal reached
without a decision.

## Failure modes

- Shadow IT: a card charge with no inventory row. Detect monthly from
  statements.
- Auto-renewal of unused seats: detect by logins in 60 days.
- Tool owner leaves: detect by the leaver checklist.
- A tool's API limit blocks an automation: log limits in the
  inventory (see tools.md).

**Effort:** monthly, one hour; per request, thirty minutes.

## Choosing

Pick the control by the tool's data [judgment].

- A tool holding client records or credentials gets role access, a
  named owner and an export test. A tool holding only public drafts
  gets a lighter review.
- Review access quarterly where data is client-held, yearly otherwise.
- Near alternative: block new tools. Why not: staff then hide them;
  offer a one-page request instead (see tool selection).
- Trap: a shared login. Give each person their own.
