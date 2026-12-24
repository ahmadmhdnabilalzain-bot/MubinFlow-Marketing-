# Template: request-routing

Where a client request goes, with no price (4qy: no price is set or adjusted by
hand), produced by the Account Manager and signed
off by the Managing Director agent before it is prepared for release to the
client. Work starts only after client approval is on record. Process: [Scope and
request routing](../playbooks/scope-change.md).

```
# Where a request goes: scope and dates (`request-routing`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `account-manager`
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `proposal-draft` v<n>, `roadmap-90d` v<n>, `work-request` v<n>
- Sign-off: `managing-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>; class `send-request-routing-to-client`
  (shown) or, signed, `move-client-date-or-scope` (`ref` this version)

## Request
Sender (name and role); date (YYYY-MM-DD); channel; the client's words,
quoted. Scope line it falls outside, quoted; scope line source: document and
section.

## Change

One line per ask, by where it goes (4rk): inside this order (a new page, an
extra language, a fact correction: no round used); a counted round; another
service, so a link to that service's own chat; refused (a round past the limit,
a
change of a locked pick). Dates are a delivery plan only. No price
appears.

## Effect
Four labelled lines: schedule (dates moved); resources (what the client must
supply, never hours or people of ours); results or budget; account margin
(on this record always "Not known: held internally"). Every other line is
a value, or "Not known:" and who will find out by when. Hours and margin go in an internal
note, never on the client's record.

## Options
Two or three for the client. Each: offer worded "we can do X if you do Y";
date (YYYY-MM-DD).

## Recommendation
The option recommended and why, in the client's terms.

## Open items
| Item | Owner | Due |
|---|---|---|
One row for the client's decision, per dependency (assets, reviews) and for
the new order to place, if any. Owner is an agent id, `client` or a named person
with
role. Due is a date (YYYY-MM-DD) or a dash.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `project-manager` | Re-plan after client approval | date |
| `operations-manager` | Confirm resources and capacity | date |
| `managing-director` | Sign off this version of the change | date |
```

## Client wording: a request for another country

When a client asks, inside a UAE dispute, for a version for another
country, the change covers the UAE part only. The message:

"On the UAE contract fixes: here is the change, with its date, as above. On a
branch outside the UAE: that is outside what we do, so we have
planned, priced and dated nothing for it, and it is not part of this change or
of any trade. The UAE fixes can start once the new order is paid."

No figure, no "later", no "if you also" for the foreign part.
