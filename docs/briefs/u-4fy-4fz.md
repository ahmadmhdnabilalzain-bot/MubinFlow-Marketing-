# U-4fy-4fz: clients who are not marketers; real-world work

ROLE: WORKER

Branch `claude/u-4fy-4fz`, made from `claude/adoring-franklin-htqrwx`.
Time limit 150 minutes. Push within 30 minutes, then after each
pack. Open no pull request. Report to the lead session
`session_01CnH9wt6XhAcUhHV3HNiWX3` with `send_message` when done (or
blocked): what changed per pack, the checks you ran and their
output, the commit.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4ch, 4cl,
4fx, 4fy, 4fz, 4ga, 4gb, 4gc (4gc overrides 4fz on shoot prices);
`docs/standards/knowledge-pack.md`; then each pack below in full
before editing it. Skills to load: `superpowers:writing-skills`
(test-first: write the eval case, see the pack fail it, then
write the pack text), `writing-skills:plain-language`.

## Why

The owner has two new rules the packs do not carry yet:
- 4fy: most clients are not marketers. The intake asks about the
  business, its goals, customers, offer and budget comfort in plain
  words; never needs the client to pick formats; turns "I don't
  know" or a wrong answer into the agent's own recommended choice,
  said in one plain line the client can correct; a client's clear,
  explicit request wins. The plan the agent chose is what is costed.
- 4fz with 4gc: for every piece the intake settles where its media
  comes from (the client's own, checked for quality and the right
  to use it; AI-made from the client's material; or a shoot). Real-
  world services go on the quotation as their own lines.

## Decisions already made (do not re-open)

1. **Shoot price** = the shooter's own price + 20% (4gc). Not x 5.
   Before the shooter sign-up exists (it is built after the gate),
   the shooter's price is the higher end of at least three current
   UAE market sources, each named and dated, then + 20%. AED 2,000
   (one 2-hour Dubai venue session, photo and video) and AED 4,000
   (a product studio set: 20 items, 5 with a 360-degree video) are a
   sanity check only: a quote far from them is flagged and
   explained, never forced to them.
2. **Other real-world services** (models, presenters, voice-over
   artists, food or prop stylists, drone, location or filming
   permits, travel outside Dubai, extra hours or sessions, second
   location, items beyond the set, music or stock licences,
   printing): the higher end of at least three current UAE sources,
   dated, as its own line; no x 5 and no added margin. Influencer
   fees and ad spend at cost, as now. UGC creators: the 4ga tiers.
   If a price cannot be read, the line is not guessed: the quotation
   waits and says what is missing.
3. The shoot is booked before the first piece that needs it. The one
   free revision never includes a reshoot; a reshoot is a change
   order, paid first.
4. The costing pack's "No handling fee" paragraph stays true for
   supplier quotes, but must say the shoot margin of 4gc is the
   owner's rule and the one exception; nothing else gets a margin.
5. Packs teach the method and the decision rule with worked cases on
   invented clients; no client names, no real figures beyond the
   owner's rules above; UAE only; no claim of compliance.

## Scope

In: `skills/client-onboarding/`, `skills/account-manager/`,
`skills/costing-analyst/`, `skills/managing-director/`,
`skills/marketing-strategist/` (each: SKILL.md routing plus new or
edited frameworks, playbooks, examples) and their `evals/<pack>/`
(new `scenarios-4fy.md` and `rubric-4fy.md` per pack, at least 3
cases each, covering a vague client, a wrong-format request, a
client with no footage, a product set, a service with no set price).
Who does what:
- client-onboarding: plain-word question bank; "I don't know"
  handling; the media-source decision per piece; the field-work
  questions (footage owned? venue? products? count? 360?).
- marketing-strategist: deriving platforms, formats, sizes and mix
  from the business; the one-line "what I chose and why".
- costing-analyst: field-work card (framework) and the lines above;
  update the shoot framework and checklist.
- account-manager: presenting the recommendation and the field-work
  lines to a client in plain words; the change order for a reshoot.
- managing-director: sign-off checks that the package fits the
  business, the media source is settled per piece and the field-work
  lines follow 1 to 3.

Out: every other path, all code under `apps/`, `packages/`,
`engines/`; `LEDGER.md`, `HANDOVER.md`, `org/`.

## Checks (all must pass; paste output in the report)

- `node tools/validate-pack.mjs skills/<pack>` for all five packs.
- `node tools/check-lines.mjs`
- `node --test tools/*.test.mjs`
- `node --test skills/costing-analyst/scripts/*.test.mjs`
- Run each new eval case yourself against the pack once (read the
  pack as the agent would, answer, mark against your rubric) and
  report the level reached; fix the pack until each reaches 3.
