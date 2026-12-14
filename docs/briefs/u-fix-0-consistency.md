ROLE: WORKER

# U-fix-0: make the rules say one thing

Repository: ahmadmhdnabilalzain-bot/MubinFlow-Marketing- (public).
Start from branch `claude/ecstatic-sagan-pzwc9n`. Push only to
`claude/u-fix-0`. Open no pull request. Time limit 90 minutes. Read
`CLAUDE.md` first; its "Worker" and "Everyone" rules apply (80-character
lines, British spelling, UAE only, no claims of compliance).

## Goal

The protocol, the org data, the release policies and the generated
agent texts disagree with each other in a handful of places. Where
they disagree, make every file say what the rulings below say. Change
meaning only where a ruling requires it; otherwise reword so the files
agree.

## Rulings (made; do not reopen; `LEDGER.md` 4gi holds 1 to 6)

1. `person` is only the client's own authorised user (approval,
   consent, release of its own material), reached through the account
   manager. Only the account manager escalates to `person`.
2. Every other matter goes to the sender's manager first, then the
   managing director. That covers a `no-one` or `never` item the
   requester presses, a spend above a limit or past a stated budget, a
   complaint's decision, a regulated question without the client's own
   document, a held piece, and claimed authority. A role whose manager
   is the managing director goes straight there. The managing director
   escalates to no one: it decides and records the reason.
3. A role that needs the client's own consent or decision asks its
   manager, who routes it through the account manager. The account
   manager asks the client (`client_send`) or escalates to `person`.
4. The release class whose person was `operator` is the managing
   director's seat. Text renders it "managing director (host queue
   `operator`)". Do not change the host's enum or queue names.
5. A client alarm: the account manager answers it, or escalates to the
   managing director (reason `other`, summary "Alarm:"). The managing
   director answers it with `alarm_answer` or hands it to the
   operations manager. State one sequence and use it everywhere.
6. A route drops a hard need on a document outside the route (this is
   how `tools/lib/routes.mjs` already works). State it in the protocol
   where routes are described. Where a document in a route needs one
   the route skips (for example a change order needing a roadmap),
   check `org/services.json` and `org/lifecycle/*.json`. If the need
   is dropped by that rule and the document still works, say so in
   the protocol; if not, remove the document from the skip list.
7. Shoot booking and permits live in the production plan's `shoots`
   table (U-org-7). Add that to the protocol where it says the project
   manager books, and to `org/artifacts.json` where the production
   plan's sections are listed, if the file lists sections.
8. The gulf reader reviews only pieces that hold Arabic copy. If
   `org/artifacts.json` can express a reviewer condition, use it;
   if not, keep the role notes and make the protocol say so once.
9. Reply rules cover moderation too. If `mustState` lists what the
   record must state, add moderation to it, and update the engine's
   or host's key only if it is data, not code.
10. Ad spend is the client's own, paid by the client to the platform,
    never on the agency's invoice (LEDGER 4gr). Do not edit
    `LEDGER.md`: it is the owner's record. Report any LEDGER line that
    disagrees, by line number, in your report.
11. A logo route's producers come from `org/services.json`. Where
    `org/artifacts.json` names other producers, add the route override
    note or make the generator text say the route wins.

## Where to look (start here, then grep)

`protocol/operating-protocol.md` (the escalation section near lines
600-650, 520-530, 780-810, 1000-1010, the alarm near 80-90, the routes
and production sections); `org/release-policy/never.json`,
`operations-manager.json`, `managing-director.json`, `standing.json`;
`org/artifacts.json`; `org/services.json`; `org/lifecycle/*.json`;
`org/role-notes.json`; the generator under `tools/lib/` that writes
`agents/*/agent.md`. Fix the source and regenerate the agents; never
hand-edit `agents/`.

## Checks before you push

- `pnpm install` if `node_modules` is missing.
- `bash tools/lead-checks.sh` all green; regenerated agents up to date.
- Add `tools/landed-fix-0.test.mjs` that pins rulings 1, 2, 4 and 5 in
  the protocol and the release policies (grep-style asserts).
- Every `SKILL.md` at most 249 lines by `wc -l`.

## Report

With `send_message` to session `session_01VEtrwkfRYFBAjnz7SUR8Mg`:
branch head, checks, each ruling done or blocked (file and line), and
the LEDGER lines that disagree.
