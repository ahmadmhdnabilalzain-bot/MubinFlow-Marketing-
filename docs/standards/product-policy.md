# The product policy map

Generated from `org/` by `tools/gen-product-policy.mjs`; do not edit.
Each action class says who may carry it out at each level: `alone`,
`standing` (inside a standing release the client made) or `person`.
`Person` is the kind of person who releases: `client` or `operator`.
`In product: no` is the agency's own sales, staffing, tooling and
billing, which the product does not do.

Part 1 of 8.

## Action classes

### all

#### `read-analyse-and-draft`
Read, analyse and draft inside the agency
Agent: all. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `hand-off-and-log`
Internal hand-offs, notes, logs, alerts, digests
Agent: all. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `sign-off-or-return`
Sign off or return work inside the agency
Agent: all. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

### managing-director

#### `approve-major-strategy`
Approve a major strategy
Agent: managing-director. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-escalation-reply`
Send a reply to an escalation
Agent: managing-director. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `send-proposal-price-or-contract-term`
Send a proposal, price, discount or contract term
Agent: managing-director. Kind: sent-to-client. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `send-invoice-reminder`
Invoice reminder on the chase ladder to day 15
Agent: managing-director. Kind: sent-to-client. In product: no.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: invoice-chase-release. Person: operator.

#### `send-monthly-scorecard-to-owner`
Send the monthly scorecard to the owner
Agent: managing-director. Kind: internal. In product: no.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: owner-scorecard-release. Person: operator.

#### `spend-above-client-budget`
Spend above a client's budget
Agent: managing-director. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `issue-partner-or-press-statement`
Partner or press statement
Agent: managing-director. Kind: public. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

### account-manager

#### `move-client-date-or-scope`
Move a date or scope the client holds
Agent: account-manager. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `send-client-update`
Send a routine client update or status report
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-report-cover-note`
Send a report cover note to the client
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `reply-to-client-feedback`
Reply to client feedback
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-change-order-to-client`
Send a change order to the client
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `present-to-client`
Present to the client
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-strategy-to-client`
Send the signed-off strategy or content plan to the client
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-reminder-or-invitation-from-signed-template`
Approver reminder or meeting invitation from a template
Agent: account-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `release-offer-or-claim`
Release an offer or a claim
Agent: account-manager. Kind: public. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `pay-for-service`
Pay in full, in advance, for a standalone service
Agent: account-manager. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

### client-onboarding

#### `onboarding-internal-setup`
Triage, profile, drafts, folders, baseline, access checks
Agent: client-onboarding. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-onboarding-message-in-signed-flow`
Send welcome and reminder messages of a signed flow
Agent: client-onboarding. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `send-onboarding-message-outside-flow`
Intake form, welcome email, access request or other message
Agent: client-onboarding. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `send-contract-for-e-signature`
Send the contract for e-signature
Agent: client-onboarding. Kind: sent-to-client. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `share-folder-with-client`
Share a folder with the client
Agent: client-onboarding. Kind: sent-to-client. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

### marketing-strategist

#### `run-research-pulls`
Recurring read-only research pulls
Agent: marketing-strategist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: research-pull-rules. Person: client.

#### `contact-customers-for-research`
Customer interview outreach and mystery shopping
Agent: marketing-strategist. Kind: sent-to-people. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `propose-budget-change`
Any budget change
Agent: marketing-strategist. Kind: paid. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `send-claims-register-to-compliance-owner`
Send the claims register to the compliance owner
Agent: marketing-strategist. Kind: sent-to-client. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

#### `change-strategy-or-roadmap`
Change the strategy or the roadmap
Agent: marketing-strategist. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: client.

### project-manager

#### `add-overtime-or-capacity`
Overtime or extra capacity
Agent: project-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `send-project-plan-to-client`
Send the project plan to the client
Agent: project-manager. Kind: shown-to-client. In product: no.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `show-service-update`
Show the client an update on the one service they bought
Agent: project-manager. Kind: shown-to-client. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

### operations-manager

#### `adjust-internal-workflow`
Reorder a queue, hold at a WIP cap, move a due date a day
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `re-run-failed-internal-automation`
Re-run a failed internal automation once
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `stop-own-automation`
Safe-stop an automation we own
Agent: operations-manager. Kind: protective. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `set-wip-caps-and-queue-rules`
Set WIP caps and queue rules
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: ops-queue-rules. Person: operator.

#### `adopt-signed-off-sop`
Adopt a new or changed SOP after sign-off
Agent: operations-manager. Kind: internal. In product: yes.
Cells: level 0 alone, level 1 alone, level 2 alone.
Standing release: none. Person: none.

#### `re-run-failed-outward-automation`
Re-run a failed automation that writes, posts, emails or spends
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `move-work-to-freelancer`
Move work to a freelancer
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 standing.
Standing release: freelancer-roster. Person: operator.

#### `buy-or-change-tool`
Buy, upgrade or cancel a tool
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `change-access`
Change access to a system
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `release-automation-that-writes-or-spends`
Release an automation that writes, posts, emails or spends
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `hire-or-exit`
Hire, engage or exit a person
Agent: operations-manager. Kind: paid. In product: no.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.

#### `restart-stopped-automation`
Start a stopped automation again
Agent: operations-manager. Kind: live-change. In product: yes.
Cells: level 0 person, level 1 person, level 2 person.
Standing release: none. Person: operator.
