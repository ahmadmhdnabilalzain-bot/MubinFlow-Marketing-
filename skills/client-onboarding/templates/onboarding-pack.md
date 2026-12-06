Producer: client-onboarding. Sign-off: account-manager. Readers:
account-manager, project-manager, operations-manager. Six parts, sent
in this order. The onboarding timeline is part of this pack (Part E);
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
- Kickoff date (YYYY-MM-DD), time in Gulf time (HH:MM), and link.
- Who the client brings to the kickoff: names with roles.
- Access request list link, with the one-line reason for each item.
- Named contacts: account manager, onboarding agent, escalation, each
  an agent id or a named person with role.
- What we will not ask for: passwords, card numbers, customer data
  before an NDA.

## Part B. Kickoff agenda
- Duration (minutes) and attendees, each an agent id or a named
  person with role.
- Numbered items: minutes, and "Ends with" the decision or output
  each must reach (every item has one).
- Pre-reads and the date they are sent (YYYY-MM-DD).
- Items parked, with owner.

## Part C. Project setup
- Workspace name and folder tree, naming convention applied.
- Dashboard requests: dashboard, owner (agent id), date.
- Communication channels and who may use them.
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
| `account-manager` | Chair kickoff, follow-up note | YYYY-MM-DD |
| `project-manager` | Build the project plan from Part E | YYYY-MM-DD |
| `operations-manager` | Confirm resources for Parts C to F | YYYY-MM-DD |
```
