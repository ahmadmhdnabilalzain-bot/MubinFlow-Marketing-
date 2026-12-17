# Template: assessment-website

Artifact id `assessment-website`. Produced by the web developer, signed
by the operations-manager; no reviewers. Needs only the signed
`client-brief`. Written from outside: no access, no login. Body shape
`MarketingAssessmentBody`. No result is guaranteed.

```
# The client's website, assessed from outside (`assessment-website`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `web-developer`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n>
- Sign-off: `operations-manager`, <YYYY-MM-DD>

## Looked at
- <What, in words>. Where: <address or "intake">. How: seen | read |
  given. When: <YYYY-MM-DD HH:MM>.

How: `seen` with `site_look` (say desktop or mobile); `read` from a
page or a search; `given` at intake. One line for each look, so the
two views of one page are two lines.

## Coverage

One row for each kind of page the site has (home, service, about,
contact, guide, legal, other): how many were read of how many exist,
the host's own numbers from `site_survey`. A service line that reads
fewer than all is returned.

- <kind>: read <N> of <M>

## Findings
- F1 (observed, high): <one plain sentence>. Evidence: <the looked
  line, the fact, the number>.

At least three. Grade: observed (rests on a looked line), inferred
(state the rule), assumed (few, never high alone). Weight: high,
medium, low.

## Opportunities
- O1 (small, now): <what would be done>. Because: F1, F3. Effect: <in
  words, no guarantee>. Needs: <the access or answer>.

Effort: small, medium, large. Can start: now, after-connection,
needs-client.

## Not assessed
- What could not be judged; why; what would let it be judged.

## Do not
- What you advise against, and why; or "None:" and the reason.

## Top three
- The opportunity ids, in order, at most three: the ones the client
  would feel first.

## Open items
- <What is unresolved>. Owner: <agent id>. Due: <YYYY-MM-DD or ->.

## Hand-off
- `operations-manager`: sign, or return with reasons, by <YYYY-MM-DD>.
- `account-manager`: take it into the recommendation, by <YYYY-MM-DD>.
- `marketing-strategist`: read it into the win plan, by <YYYY-MM-DD>.
- `creative-director`: read it before the concepts, by <YYYY-MM-DD>.
```

## Choosing

- **Use when only the signed brief exists** and the site is read from
  outside, with no access and no login.
- **Does not fit**: a build review or an audit with access; use the
  [QA report](qa-report.md) or the
  [site audit fix list](../playbooks/site-audit-fix-list.md).
- **Trap**: a guarantee. State what was not assessed and why.
