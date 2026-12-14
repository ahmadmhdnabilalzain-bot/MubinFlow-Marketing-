# Template: assessment-social

Artifact id `assessment-social`. Produced by the social media manager,
signed off by the account manager; no reviewers. It stays inside the
agency and feeds the `agency-recommendation`, which the account manager
builds from it. Fill every field; write "Not known:" and how it will be found
rather than leave one empty. The body is the shared assessment body:
`looked`, `findings`, `opportunities`, `notAssessed`, `doNot`,
`topThree` and `coverage`. No result is guaranteed anywhere in it.
Build it with [the playbook](../playbooks/assess-new-client.md).

```
# Social assessment (`assessment-social`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `social-media-manager`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from (only sources used): `client-brief` v<n>; other material in
  plain words
- Sign-off: `account-manager`, <YYYY-MM-DD> or Not known: when

## Looked at

One item for each profile, page, listing or source you used, saying in
`what` how much of it loaded. At least one item for every finding that
is observed.

- L<n>: <what was looked at, one line>
  - where: <the address, or intake>
  - how: seen (with `site_look`) | read (a page or a search) | given
    (at intake) | measured (`platform_read` or `public_read`, the call
    and the day) | glance (`web_capture`: one look at a profile the
    business links, not insights)
  - glance: <for a glance row only: one look; what the page showed:
    bio, verified mark, follower count as shown, last post date,
    languages; or a sign-in wall>
  - when: <YYYY-MM-DD>

## Coverage

One row for each kind of page the site has (home, service, about,
contact, guide, legal, other): how many were read of how many exist,
the host's own numbers from `site_survey`. A service line that reads
fewer than all is returned.

- <kind>: read <N> of <M>

## Findings

At least three (see Not assessed). Give each count with its sample and
date. Each observed finding names the `L`
item it rests on.

- F<n>: <the finding, one sentence>
  - evidence: <the count and its sample, or the quoted post, and the L
    item>
  - quote: <a line quoted in the evidence, instead of an L item>
  - quoted from: <the address, or intake>
  - grade: observed | inferred | assumed
  - weight: high | medium | low

## Opportunities

Each rests on findings; the three the client would feel first lead.

- O<n>: <the action, one sentence>
  - because: <F ids>
  - effect: <in words; guarantee no result>
  - effort: small | medium | large
  - needs: <the access, connection or answer it waits on, or nothing>
  - can start: now | after-connection | needs-client

## Not assessed

One item for each thing you could not judge.

- <what>: why not; what would let it be judged.
  - area: <the platform, where one cannot be read>
  - who can give it: <the person or team>
  - unlocked by: own-connection | official-api | client-export |
    client-screenshot (one or more)
  - whole: yes, when no area could be judged; three findings are then
    not wanted

Write a linked profile here last: after `public_read` and one glance
at it (a `looked` row, how: glance). Only what neither gave is here.

## Do not

What the social media manager advises against, and why. May be empty: write
"Nothing to advise against." and say why.

- <advice against>: why.

## Top three

Up to three opportunity ids, in order, each with one line of reason.

1. O<n>: <reason>

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `account-manager` | Read it into the recommendation | YYYY-MM-DD |
| `marketing-strategist` | Read it into the win plan | YYYY-MM-DD |
```

Rows to fill in "Hand-off": the account manager (signs it, then reads it
into the recommendation).
