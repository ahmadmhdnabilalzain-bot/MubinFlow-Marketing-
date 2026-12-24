ROLE: WORKER

# W-SITE-FONT-CHOICE: the agent picks the client's font (5cu)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December 2026: "The agent picks the best font for the
client". Rule: for a client with no font of their own the agent picks the
faces that suit that client best, English and Arabic together, and files
the reason. Inter and IBM Plex Sans Arabic are a choice, never the default.
A client's own font is kept. Two families at most. Arial, Roboto and bare
system type stay out.

Branch claude/w-site-font-choice, base claude/adoring-rubin-ijyjx6. Push
there only, no pull request. Time: 90 minutes, a report at 45.

## What stands in the way today

- `tools/lib/site-fonts.mjs`: FAMILIES and STACK force the two faces on
  every site; four display pairs hang on the design directions.
- `tools/lib/site-qa-files.mjs`: a site with any other family fails.
- `tools/lib/site-provenance.mjs`: knows only those files.
- `docs/standards/ui-bans.md`, section 3, and whatever repeats it: search
  packs, agent files, org/, packages/ (site, brand, cards, documents, email).

## Do

1. List every place that forces or checks the two faces, for each service,
   in `docs/verification/site-font-choice.md`: forced, checked, or only named.
   Our own apps and our own site keep their fonts: leave them.
2. One shelf file: each face with id, script, licence read at its source,
   files, weights, what it was tried in. Begin with the faces already in the
   repository. The pool worker adds pairs later: adding one is data, not code.
3. The choice is a field on the client's brand record (the client's own font,
   or the picked pair with its reason), filled by the creative director's
   seat before concepts and shown to the client with the concept, never as
   a separate question. Missing = the build stops and says so; it never falls
   back to Inter in silence.
4. The build ships exactly the picked faces as WOFF2 with their licence. The
   check passes the picked faces and fails any other, more than two families,
   a face without a licence, or a face without Arabic letters on an Arabic
   page. Keep the size limits and every other test as strict as today.
5. Mend the words in ui-bans.md section 3 and its copies to match 5cu.
   The owner's own list stays word for word where it is quoted; mark the
   replaced line there. Do not touch `clean-pool/` or LEDGER.md.
6. Other services (social, logo, documents, cards): if they force Inter on a
   client's work, mend the same way when it is small; else list it.

## Prove

Failing tests first. Then build two invented clients on stand-ins, a
perfume house and an AC repair firm, English and Arabic: two different
pairs, each page looked at in a browser at 1440 and 390 wide. File the
pictures' paths and what you saw. No paid call.

## Report

Hash, what changed, checks with their counts, what you did not do.
