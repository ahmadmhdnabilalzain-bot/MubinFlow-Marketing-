Producer: client-onboarding. Sign-off: account-manager. Readers:
account-manager, project-manager, operations-manager. Six parts, sent
in this order. The product has no kick-off screen (a live kick-off is
the account
manager's, prepared by the kick-off playbook): Part B is the
set-up walk-through, the client's path through the intake, terms, set-up
and link screens, and the set-up walk-through fields of Part A name
the set-up date and the screen link. The part titles keep their names so the
schema stays one. The onboarding timeline is part of this pack (Part E);
the project plan comes later, after the roadmap. Risks and dependencies
are rows of Open items. A field with no value says "Not known:" and how
it will be found.

```
# Onboarding pack (`onboarding-pack`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `client-onboarding`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `client-brief` v<n>, `access-checklist` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: <person>, <YYYY-MM-DD>, level <n> | standing release <name>

## Part A. Welcome message
- Language(s) the client prefers (Arabic text with an English gloss
  when the contact reads Arabic).
- Subject line.
- Greeting by name and title.
- Exactly three sentences: what happens next, what we need, by when.
- Set-up date (YYYY-MM-DD) and Gulf time (HH:MM) by which the client
  is asked to finish the set-up screen, and the link to that screen.
- Who from the client's side takes part in the set-up: names with
  roles.
- Access request list link, with the one-line reason for each item.
- Named contacts: account manager, onboarding agent, escalation, each
  an agent id or a named person with role.
- What we will not ask for: passwords, card numbers, customer data
  before its purpose is recorded.

## Part B. Set-up walk-through
- Duration (minutes) of the whole set-up, and who takes part, each an
  agent id or a named person with role.
- Numbered steps, one per screen action: minutes it takes, and "Ends
  with" the state the screen shows (every step has one).
- What the client reads first and the date it is sent (YYYY-MM-DD).
- Items parked, with owner.

## Part C. Project setup
- Agents' workspace name and folder tree, naming convention applied;
  there are no shared folders.
- Dashboard requests: dashboard, owner (agent id), date.
- Communication channels (the client's inbox, and any chosen
  messaging channel) and who may use them.
- Approval rules: who approves what, in working days, and what
  silence means.

## Part D. Agreed response times
| Direction | Channel | Urgency | Response time | Cover hours |
One row per case. Direction: agency to client | client to agency.
Channel: email | WhatsApp | phone | any. Urgency: normal | urgent.
Response time is one figure with its unit; cover hours are days and
HH:MM to HH:MM in Gulf time.
- The client's working days and hours, and Friday hours.

## Part E. Onboarding timeline
| Milestone | Owner | Depends on | Date |
Milestone, owner (agent id or client role), dependency, and date
(YYYY-MM-DD). Dates that cannot move are marked fixed.

## Part F. First 14 days
| Days | Output | Owner |
One row per span of days: the output and its owner (agent id, `client`
or a named person with role). The last row is the first visible value.

## Open items
| Item | Owner | Due |
| Risk, dependency or open decision | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| `account-manager` | Answer the client's questions; chase | YYYY-MM-DD |
| `project-manager` | Build the project plan from Part E | YYYY-MM-DD |
| `operations-manager` | Confirm resources for Parts C to F | YYYY-MM-DD |
```
