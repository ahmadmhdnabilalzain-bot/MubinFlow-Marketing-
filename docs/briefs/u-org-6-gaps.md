# Unit U-org-6: close the org gaps found before exam 3

ROLE: WORKER

Lead: session `session_01VEtrwkfRYFBAjnz7SUR8Mg`; report there with
`send_message`. Base: the branch your session starts on (it holds
U-org-5, the 4gi routing). Push only to the branch named in your
session prompt. Open no pull request. Start no sub-sessions. Time
limit 120 minutes. Sonnet.

## Why

A review of the org files found places where two files disagree or
no file gives an answer. Agents act on these files. Each item below
gives the files and the lead's decision; apply it with the smallest
change that makes every file agree. Do not reopen a decision; if one
cannot be applied (a schema or a test forbids it), stop on that item
and report the file and line.

## Items and decisions

1. **Logo package producers.** `org/services.json` (the `logo`
   package, about lines 268-275) names the logo designer as maker of
   `design-deliverable` and `brand-guidelines`; `org/artifacts.json`
   (about 468, 582) names the creative director and the graphic
   designer, and `agents/logo-designer/agent.md` "You make" names
   neither. Decision: in the logo package the logo designer makes
   both; elsewhere the current producers stand. Use the catalogue's
   way of stating a package-specific producer if it has one; if it
   has none, add the logo designer as a producer of both and say in
   the role text when it makes them.
2. **Standing level of `released-content-calendar`.**
   `org/release-policy/standing.json` (about line 11) says from level
   1; the creative director's pack says level 2. Decision: the data
   file wins; correct the pack line.
3. **Booking a shoot.** The protocol (about 551-552) and `org.json`
   (about 369) tell the project manager to book a shoot, but nothing
   carries it. Decision: the booking is recorded as shoot rows in the
   `production-plan` (shooter, date, place, items, price line from
   the field-work card) by the project manager; until the app's
   shooter sign-up exists (after the gate), the account manager asks
   the client for the venue and date through the usual client route.
   No new tool. Put this in the protocol section and the project
   manager's role text.
4. **Filming and location permits.** No file names a role. Decision:
   the project manager records each permit a shoot needs in the
   `production-plan` shoot row (who holds it, status); the client's
   own permit is asked for through the account manager; a permit the
   agency must buy is a pass-through line on the field-work card
   (costing analyst).
5. **Package ids.** `org/services.json` has no id for the content,
   scheduling, campaigns, all-in-one and all-in-one-plus-rework
   packages (`LEDGER.md` 4gl, 4gq). Decision: add them with the
   services each holds; campaigns priced x 20 on its own cost lines
   (4gr); all-in-one priced as the sum of its services (4gq).
6. **Scheduling posting plan.** No artifact carries it. Decision: the
   `content-calendar` carries the posting slots (platform, date and
   time in UAE time, link, source of the time: dated UAE peak hours
   or the account's own four-week insights) for the scheduling
   service; its signer stays as the catalogue says.
7. **Strategy for a single-service client.** Decision: a
   scheduling-only client needs no marketing strategy; a content or
   campaigns client does (content is made to perform, 4gd). State it
   with the lifecycle's own condition form (`needsWhen` or similar).
8. **Ad spend.** `agents/costing-analyst/agent.md` front matter
   (generated from the pack: "listed apart at cost") and
   `skills/costing-analyst/frameworks/pass-through-lines.md` (lists
   the client's ad spend beside the total) disagree with 4gr. Decision
   (4gr): ad spend is the client's own, paid on the client's card,
   never on the agency's quotation or invoice; a quotation may state
   the client's planned ad budget as information outside the totals.
   Fix the pack and the description source.
9. **Gulf reader reviews.** `org/artifacts.json` lists the gulf
   reader as reviewer of `email-campaign` and `copy-deliverable`
   always; `org.json` (about 371) ties it to Arabic copy. Decision:
   only where the piece holds Arabic copy, using the catalogue's
   condition form; if it has none, say so in the role texts.
10. **Moderation under `reply-rules`.** Decision: the client's
    `reply-rules` record covers both replies and moderation (hide or
    delete by the client's listed classes); say so in
    `org/release-policy/standing.json` and the community manager's
    pack.
11. **`cost-model` in product.** `org/artifacts.json` (about 268)
    marks it `inProduct: false`, yet quotations and change orders
    price from it. Check the host: if the product stores it, set it
    true; if not, report and leave it.
12. **The costing analyst "reports why".** When a sheet comes out far
    from the owner's check figure (4gq), it says why in the
    `cost-model` notes, handed to the account manager and the managing
    director. State it in the costing role text.
13. **The alarm's step up.** Protocol about 75-84: the account
    manager's step to the managing director names no tool. Decision:
    `escalate` to `managing-director`, reason `other`, summary
    starting "Alarm:"; the managing director answers with
    `alarm_answer` or hands it to the operations manager.
14. **`fixes[].point`.** State in protocol section 4 that it is the id
    of the blocking point being fixed.
15. **Conditions found true.** Protocol about 133-137 has conditional
    needs but no place to record which conditions held. Decision: the
    maker states them in the envelope's notes line "Conditions:"; no
    new field.
16. **Pack lines still sending matters to the operator or `person`**
    (U-org-5 did not touch these files): `skills/business-kit-
    designer/SKILL.md` about 143, `skills/logo-designer/SKILL.md`
    about 137, `skills/managing-director/SKILL.md` about 144 (the
    managing director has no one above it), `skills/media-generation/
    SKILL.md` about 33 and 93 (a third attempt goes to the manager,
    then the managing director), `skills/project-manager/SKILL.md`
    about 248. Apply the 4gi routing of `docs/briefs/u-org-5-4gi.md`;
    keep each SKILL.md at most 249 lines by `wc -l`.

## Files in scope

`org/**`, `protocol/operating-protocol.md`, the generator inputs,
regenerated `agents/**`, the packs named above, tests under `tools/`
whose expected text the change moves. Out of scope: `packages/**`
(report host code that blocks an item), `LEDGER.md`, `HANDOVER.md`.

## Rules and checks

Lines at most 80 characters. British spelling. UAE only. No claim of
compliance or certification. No client names. Before every push:
`pnpm install` once in a fresh container, then
`bash tools/lead-checks.sh` all green, regenerated `agents/`
committed.

## Report

Branch and head commit; per item: done or blocked, files and lines;
the `lead-checks.sh` output.
