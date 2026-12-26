# Template: website-build

Artifact id `website-build`. Produced by the web developer, signed off
by the operations-manager. One record for each build round of a whole
site: round 1 is version 1, and each later round is the next version.
Each round gets one review from the quality-reviewer, cro-specialist,
seo-specialist and creative-director; the next round starts only on
their findings (`docs/standards/hand-offs.md`, points and rounds). Fill
every field; write "Not known:" and how it will be found, or "Not
applicable:" and why, rather than leave a field empty. Event rows
answer the rows of the `measurement-plan`.

```
# Built website, one record for each build round (`website-build`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-copy` v<n>, `website-visuals` v<n>,
  `website-motion` v<n>, `measurement-plan` v<n>, and the earlier
  `website-build` v<n>
- Reviews: `quality-reviewer`: agree | change | object, <YYYY-MM-DD>;
  the same for `cro-specialist`, `seo-specialist`, `creative-director`
- Sign-off: `operations-manager`, <YYYY-MM-DD>

## Round
- Round: the number, 1 to n.
- Staging URL: address.
- Build reference: commit or version name, and its date (YYYY-MM-DD).
- Depth (`LEDGER.md` 5bb): live 3D, film, or 3D made in advance; which one,
  why for this business, and the pages that carry it. Never none.
- Pages built: one line each with the path, `lang`, `dir` and
  whether it is new, changed or unchanged this round.
- Changed since the last round: what and why, or "Not applicable:" in
  round 1.

## Build and tests
- Checks: Markdown table, columns Check, Result (pass | fail),
  Evidence (the tool, the file or the measured figure).
- Lab LCP in ms, CLS, weight in KB, method, date (YYYY-MM-DD).

## Tracking
- Events: Markdown table, columns Event (the plan's name), Trigger,
  System that records it, Test method, Result.
- Published version name.

## Findings of the last round
- Round 1: "Not applicable:" no earlier round.
- Later rounds: one line for each point of the four reviews: id, by
  whom, kind (blocking | note), the words, the answer (what was fixed,
  or the reason it was kept), and closed by (the reviewer, or "open").

## What is left
- One line each: unfinished work or a risk, or "Not applicable:" and
  why.

## Grade
- Depth (`LEDGER.md` 5bb): live 3D, film, or 3D made in advance; which one
  and why for this business. Every brand website carries one, whatever its
  level. Only policy, terms, booking, form and buying pages say "none".
- Level: weekend (the default) or agency-scale. Agency-scale only
  with real authored 3D files.
- Premium: yes or no. Yes needs the review loop below.
- Authored 3D: one line each, a stored file ending .glb or .gltf and
  what it is; none for a weekend grade, whose depth is then a film or a
  sequence made in advance.

## Review loop
- Rounds: one line each, numbered 1 to n: scroll films of the page
  (at least 2), reference films (at least 1), critique by the
  `quality-reviewer`, verdict fix or accept, fixes made, date
  (YYYY-MM-DD). Premium needs 3 or more rounds: every round but the
  last is fix, the last is accept.
- Lesson: one line per round (what failed, cause, what to change next
  build); read at the start of the next build for this client.
- Not premium: "Not applicable:" and why.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, unfinished work, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `seo-specialist` | check the search basics on staging | YYYY-MM-DD |
| `ppc-specialist` | hold campaigns until the round is signed | YYYY-MM-DD |
| `project-manager` | plan the launch from the signed round | YYYY-MM-DD |
| `cro-specialist` | audit the page set before approval | YYYY-MM-DD |
| `marketing-analyst` | confirm each event reaches its system | YYYY-MM-DD |
| `performance-lead` | read the build before the campaign | YYYY-MM-DD |
```

## Choosing

- **Use this template for each round of a whole-site build** from the
  signed copy and visuals.
- **Does not fit**: one landing page; use `website-build`.
- **Fill or say why**: "Not known:" and how it will be found, or "Not
  applicable:" and why; never an empty field.
