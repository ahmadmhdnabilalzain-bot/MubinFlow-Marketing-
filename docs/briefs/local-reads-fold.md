ROLE: WORKER

# Brief: fold the local reads into the packs (LR1)

The owner's local session read pages we could not reach and wrote
`docs/research/local-reads.md` (sections 1 to 8). Put what it found
into the packs, replacing older, weaker or wrong statements.

## Goal and done-when

Every pack statement on these topics agrees with the file, cites it
or its primary link with the read date, and keeps the file's own
limits (what it marks not found or unverified stays so):
- UAE advertiser permit (now the National Media Authority): who needs
  it, exemptions, length, fee and the three-year fee exemption, the
  decision time, the permit number shown, the disclosure duty in
  Article 33(6) and 33(7) of the Executive Regulation (Arabic text
  prevails), the penalty table from Cabinet Resolution 42 of 2025, and
  the official dates (31 Oct 2024, 29 May 2025). No enforcement date
  for the permit and no fixed label wording: say "not found on an
  official page" and never state the press date as official.
- Media content standards: the one ad-specific line.
- Meta: the eight-event ranking is gone; six campaign objectives; the
  two policy pages that no longer exist replaced by the current ones.
- VAT: VATP044 is not about advertising platforms; remove any claim
  that it is.
- Rates: Central Bank USD to AED 3.6725 (10 Dec 2026); WhatsApp UAE
  rate card per delivered message, with the free-service conflict
  stated as unresolved.

Search every pack (`grep -rn` over `skills/`) for each topic; the
compliance pack (`advertiser-and-creator-permits.md`,
`media-content-standards.md`, `change-watch.md`, `sources.md`) and the
`uae.md` files are the main places. A creator booking must ask for the
permit number before a paid post (add that step where creators are
booked, with an eval).

## Scope

In: `skills/**` and `evals/**` text only. Out: code, `LEDGER.md`,
`HANDOVER.md`, `docs/research/local-reads.md` itself, and
`skills/costing-analyst/**` (another unit). No claim of compliance or
regulator acceptance: write what the text says, not that we meet it.

## Checks, time, branch, report

`node tools/check-lines.mjs`, `node tools/check-org.mjs`,
`node tools/validate-pack.mjs --all`, `npm run -s gen:check`,
`node --test tools/*.test.mjs`. 60 minutes. Branch `claude/lr1-fold`;
push only there; no pull request. Report to the lead with
`send_message` to the session named in your first message: each file
changed and what changed, statements removed, checks run.
