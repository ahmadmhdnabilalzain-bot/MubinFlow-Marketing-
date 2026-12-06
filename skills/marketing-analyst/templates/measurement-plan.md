# Measurement plan (`measurement-plan`)

Produced by the Marketing Analyst; signed off by the Account Manager.
Written twice: v1 before the strategy and v2 after it. Built with the
[measurement plan playbook](../playbooks/measurement-plan.md).

## Header (fill in first)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n>, `access-checklist` v<n>; v2 adds
  `marketing-strategy` v<n> and `budget-allocation` v<n>
- Sign-off: `account-manager`, <date>

Reporting currency (AED), time zone (Gulf Standard Time), week start.

## 1. Baseline and tracking audit (v1)
- What can be measured today, the baseline figures with source and
  window, and the result of the
  [tracking audit](../playbooks/tracking-audit.md).

## 2. Decisions the data must support
- Three to five decisions, each with an owner and cadence. A KPI with
  no decision behind it is cut.

## 3. KPI map (v2)
- Each KPI of the signed-off `marketing-strategy` mapped to its events
  and data sources: definition (linked to the shared
  [measurement](../../measurement/SKILL.md) pack, never restated),
  source system, refresh, owner, target and the basis of the target.
- Mark each `outcome`, `driver` or `diagnostic`. The strategy owns the
  tree; this section adds no KPI of its own.

## 4. Events
- Table: event (names from the measurement pack's event taxonomy),
  trigger, parameters, key event yes or no, value, system, builder,
  test method.
- Phone, WhatsApp and CRM outcomes: capture route and expected
  undercount.

## 5. UTM rules
- Allowed values per parameter, case rule, who creates links, where the
  register lives; campaign names follow the shared naming convention.

## 6. Data sources and joins
- Per source: account id, access holder, export or API route, refresh,
  lag, limits. Join keys; currency and time-zone rule.

## 7. Attribution stance
- Which number answers which question; the tolerances live in the
  measurement pack's data-quality checklist (linked, not restated).

## 8. Consent, privacy and retention
- Banner behaviour, modelling expected, retention setting, the
  personal-data rule for reports.

## 9. Reporting rhythm
- Weekly, monthly, alert rules, recipients and route to sign-off.

## 10. Build list
- Ordered tasks: owner, due date, how each is verified.

## Open items
| Item | Owner | Due |
|---|---|---|
| Known gaps with estimated size and plan to close them | | |
| Risks, open decisions, dependencies | | |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | Build the events and test them | |
| `ppc-specialist` | Use the UTM rules and conversion set | |
