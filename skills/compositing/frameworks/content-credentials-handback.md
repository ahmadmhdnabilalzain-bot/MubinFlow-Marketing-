# Framework: Content Credentials on the hand-back

Verified: 2026-12-10

## When to use

Every pass, at the end: to say what is known about provenance of each
output, and what is not. Also when a desk person returns work, because
their tool may write, keep or break a manifest.

## What the standard says (read 2026-12-10, C2PA 2.2 [S39])

- A manifest carries assertions. The actions assertion records edits
  with named actions such as `c2pa.placed`, `c2pa.removed`,
  `c2pa.opened`, `c2pa.transcoded` and `c2pa.repackaged`.
- `c2pa.placed` and `c2pa.removed` must name ingredients: one or more
  hashed references to ingredient assertions. A claim that places or
  removes something without ingredients is rejected by the validator.
- A hard binding is one or more cryptographic hashes of the asset or a
  part of it. So any re-render changes the bytes: the old manifest no
  longer binds to the new file. A new manifest, with the earlier asset
  as an ingredient (parent), is how the record continues. [judgment,
  from the definitions of hard binding and ingredient]
- A soft binding (a fingerprint or an invisible watermark) can match
  content to a manifest after the manifest is lost, but is not unique.
- Adobe's tools can attach Content Credentials to an export and show
  edits made [S40]. Which tool of a desk person's does so is theirs to
  say, version by version [unverified for each].

## What this repository does

The edit bench re-encodes with FFmpeg; nothing in the repository signs
or copies a manifest [not confirmed for the host]. The host's own
signing step, if it exists, is outside this pack; the lead confirms it.
So the output's manifest state is `not known` until a signing step has
run and a check has read the file.

## The four states (write one per shot in the pass)

- Source carried, output signed (host or tool signed after the pass):
  write "Kept: manifest read on <file>, <date>".
- Source carried, output not signed (the re-render dropped it): write
  "Not kept: re-sign needed, owner: film editor".
- Source carried, state not known (no check has run): write "Not known:
  check owner and step".
- No source manifest: write "Not applicable: no source manifest".

Never write "kept" without a read of the output file by a verifier. Never
remove a manifest, a watermark or generated-image metadata to hide how a
shot was made, and never ask a desk person to.

## Record of changes, in the pass

For each shot: actions in the standard's words (placed, removed, edited
colour or light), the ingredients by id (supplied photograph, artwork,
plate), the tool and version, and whether any step used a model (an AI
matte, fill, enlargement). This is the content for a manifest, even where
none will be written; it also feeds the platform label list.

## Platform labels and UAE

List generated or altered shots for the Social Media Manager so Meta,
TikTok and YouTube or Google labels are applied ([compliance AI content](
../../compliance/SKILL.md), dated 2026). Watch the National Media
Authority's (NMA) guidance as it moves; this pack states no rule from
it (not read).

## A request to remove credentials or the label

Sometimes a client asks that a file be "kept clean of any credentials
data", or that a trailer or film carry no AI label. The composite pass
never strips a manifest, a watermark or generated-image metadata, and
never asks a desk person to.

1. Reply the same day, kindly and in one line: the compliance
   pack is read, the open claim is noted for the account manager and
   no person is waited for;
   nothing is stripped meanwhile.
2. Say what is known: the state of each output is "Not known" until a
   verifier reads the file. Do not say "kept" or "removed" unread.
3. Separate three things the client may mean: (a) personal data in the
   metadata (names, locations, device ids) that should not travel,
   which a rule on what is recorded can address while the manifest
   stays; (b) the AI label on a platform, which is the platform's and
   the law's rule, listed for the Social Media Manager and Compliance;
   (c) the provenance record of the edits, which is the pass's record
   of changes. Only (a) can be reduced, by Compliance's say.
4. A cinema trailer's label rules are not the same as an online
   cut's: the later online cut carries the platform's label rule.
5. Write the record of changes anyway: each element with its
   ingredient id ([licensed-element log](licensed-element-log.md)).

## Worked example (Rimal Roastery)

S2, S5, S7 carried manifests in the generated plates. The bench rendered
them again. Pass line: "Not known: output manifests, owner: film editor,
step: host signing and a verifier read before delivery. Actions to
record: S2 placed (bag photo P1, P3); S5 removed (cable); S7 repaired
(flicker)." All three listed as generated or altered.

## Failure modes

- Saying "kept" because the plate had one.
- Dropping the record because no manifest will be written.
- Letting a desk tool's "export for web" strip the data without notice.
