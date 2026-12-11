# Template: assessment-arabic

Artifact id `assessment-arabic`. Produced by the Arabic editor, passed
by the automated reader panel; no other reviewers. It stays inside
the agency and feeds the `agency-recommendation`, which the account
manager builds from it. Fill every field; write "Not known:" and how
it will be found rather than leave one empty. The body is the shared
assessment body:
`looked`, `findings`, `opportunities`, `notAssessed`, `doNot`,
`topThree` and `coverage`. No result is guaranteed anywhere in it.
Build it with [the playbook](../playbooks/assess-new-client.md).

```
# Arabic assessment (`assessment-arabic`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `arabic-editor`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n>; other material in plain words
- Reader panel: passed (editor, Gulf, back-translation), <YYYY-MM-DD>
  or Not known: when
- Sign-off: `creative-director`, <YYYY-MM-DD> or Not known: when

## Looked at

One item for each page, listing or source you used, and one for the
coverage list, in its first line (full, partial, English under an Arabic
address, absent). At least one item for every finding that is observed.

- L<n>: <what was looked at, one line>
  - where: <the address, or intake>
  - how: seen (with `site_look`) | read (a page or a search) | given
    (at intake)
  - when: <YYYY-MM-DD>

## Coverage

One row for each kind of page the site has (home, service, about,
contact, guide, legal, other): how many were read of how many exist,
the host's own numbers from `site_survey`. A service line that reads
fewer than all is returned.

- <kind>: read <N> of <M>

## Findings

At least three. Quote the Arabic and give a gloss. State the level (1 to
5, [severity](../frameworks/severity-ranking.md)) in the finding. Each
observed finding names the `L` item it rests on.

- F<n>: <the finding, one sentence, with its level>
  - evidence: <the quoted Arabic, its gloss, the corrected line when
    high or medium, and the L item>
  - grade: observed | inferred | assumed
  - weight: high | medium | low

## Opportunities

Each rests on findings; the three the client would feel first lead.

- O<n>: <the action, one sentence; one corrected line at most>
  - because: <F ids>
  - effect: <in words; guarantee no result>
  - effort: small | medium | large
  - needs: <the access, connection or answer it waits on, or nothing>
  - can start: now | after-connection | needs-client

## Not assessed

One item for each thing you could not judge.

- <what>: why not; what would let it be judged.

## Do not

What the Arabic editor advises against, and why. May be empty: write
"Nothing to advise against." and say why.

- <advice against>: why.

## Top three

Up to three opportunity ids, in order, each with one line of reason.

1. O<n>: <reason>

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `creative-director` | Read it with the copy one | YYYY-MM-DD |
| `account-manager` | Read it into the recommendation | YYYY-MM-DD |
| `marketing-strategist` | Read it into the win plan | YYYY-MM-DD |
```

Rows to fill in "Hand-off": the creative director (reads it); the account
manager (reads it into the recommendation).
