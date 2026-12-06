# Brief: stage 2, unit D2: corrections to the order and release data

ROLE: WORKER

Branch: `claude/s2-d-order-release` (continue on it after merging the
integration branch). Lead: the session that started you. Time limit:
40 minutes. Open no pull request. Do the work yourself.

## Goal

The 17 role packs read your data files in their final round and
reported rows they think are wrong. The lead has decided each one.
Apply the decisions below, extend the checker for one new key, and
report anything a decision breaks.

Before you start: `git fetch origin claude/zen-fermi-i987q2 && git
merge --no-edit FETCH_HEAD`. Read section 2 of
`docs/standards/hand-offs.md` again: it is version 5 and has two new
rulings (building in a paused or unpublished state is preparation; a
one-off send is released by a person at every level) and one more
protective action (rolling a site back to the last released version).

## A new key: `needsWhen`

Some needs hold only for some documents. A lifecycle row may carry
`needsWhen`: a list of `{ artifact, status, when }`, where `when` says
in plain words when the need applies. The workflow treats `needs` as
gates and `needsWhen` as gates only when the task says the condition
holds. The checker validates `needsWhen` rows like `needs` rows
(known artifact, known status, non-empty `when`), and leaves them out
of the cycle check and the order check.

## Order of work

1. `project-plan`: add the need `content-pillars`, signed-off. In
   `org/artifacts.json` add `project-manager` to the consumers of
   `content-pillars`, then run `node tools/gen-org.mjs`.
2. `design-deliverable`: move `copy-deliverable` to `needsWhen`,
   status `draft`, when "the asset carries copy".
3. `campaign-build`: move `design-deliverable` to `needsWhen` ("the
   campaign uses image or video assets") and `keyword-map` to
   `needsWhen` ("the campaign is a search campaign").
4. `landing-page-spec`: move `optimisation-plan` to `needsWhen` ("the
   page comes from an optimisation decision"); add `needsWhen`
   `cro-audit`, signed-off, "the page replaces or changes an existing
   page".
5. `email-campaign`: add the need `lifecycle-map`, signed-off; move
   `design-deliverable` to `needsWhen` ("the email carries designed
   assets").
6. `budget-allocation`: cadence `monthly`.
7. `optimisation-plan`: add the need `performance-dashboard`, draft;
   move `lifecycle-report`, `paid-report` and `ranking-report` to
   `needsWhen` ("the client runs that channel").

## Release policy

8. `release-offer-or-claim` (performance lead): that role never makes
   an offer or a claim. If the account manager's file has a class for
   the same action, delete this one and add the performance lead's
   pack to that class's `from`; if not, move the class to
   `account-manager.json` with that owner.
9. Every class that builds inside a client's account in a paused,
   draft or staging state (`build-campaign-paused`,
   `build-flows-and-segments-in-draft`, and any other you find for the
   social, web and SEO roles): kind `internal`, level 0 `person`,
   levels 1 and 2 `alone`. List the ones you changed.
10. `change-strategy-or-roadmap` (SEO specialist): the strategist owns
    the strategy and the roadmap. Merge it into the strategist's
    equivalent class if there is one (add the SEO pack to `from`),
    else move it there.
11. Crm and email: rename `pause-own-email-sends` to `pause-own-sends`
    ("on any channel"); `restart-email-sends` to
    `restart-sends-or-flows`; word `send-in-approved-flow` and
    `send-one-off-campaign` for email, WhatsApp and SMS; split
    `use-segment-for-send-or-ad-upload` into `use-new-segment-for-send`
    (sent-to-people, `person` at every level) and
    `upload-audience-or-outcomes-to-ad-platform` (live-change,
    `person` at every level). `send-one-off-campaign` stays `person`
    at every level.
12. Web developer: add `roll-back-to-last-release`, kind `protective`,
    `alone` at every level.
13. `never.json`: check that widening a release level, a limit or a
    standing release is there, with the operations manager's and the
    managing director's packs in `from`; check that the reply to a
    complaint or a medical, legal or financial question names the SEO
    pack in `from` if that pack's `## Acting alone` says so.

For every id you rename or remove, run `grep -rn "<old id>" skills
docs org tools packages` and list the hits in your report: do not
edit `skills/`.

## Limits

Touch only `org/lifecycle/`, `org/release-policy/`,
`org/artifacts.json` (item 1 only), the generated
`packages/contract/src/marketing-org.ts`, `tools/check-org.mjs`,
`tools/lib/` and test files under `tools/`. Tests first for
`needsWhen`. If a decision makes the checker fail for a reason other
than the missing key (a cycle, an order that no longer holds), stop
on that item, apply the rest, and report it.

## Checks

`node --test tools/*.test.mjs`, `node tools/check-org.mjs`,
`node tools/gen-org.mjs --check`, `node tools/check-lines.mjs`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-d2: pushed <sha>`; each check's result; per item 1 to 13: done, or
not done and why; ids renamed or removed with the grep hits; classes
changed under item 9; anything a decision broke. End commit messages
with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
