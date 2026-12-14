# Content credentials: the editor's hand-off steps

Verified: 2026-12-14. Topic T68. What a manifest is and the disclosure
law are in the compositor pack (content-credentials framework) and the
compliance pack (`ai-generated-content.md`). This file gives the steps
an editor takes so provenance is neither lost nor faked in the cut.

## What the specification says that matters in the cut

A C2PA manifest is a signed claim about an asset. Its first action is
`c2pa.created` or `c2pa.opened`; a claim whose first action is anything
else is rejected [S10904]. Every active manifest must carry exactly one
hard binding to the content (a `c2pa.hash.*` assertion, for video the
BMFF type) [S10904]. So any change to the bytes of the file (re-encode,
trim, a caption burn) breaks that binding: the old manifest no longer
describes the new file. A generated source may name its origin with the
IPTC value `trainedAlgorithmicMedia` as digital source type, as the
specification's own example does [S10904].

## Method

1. **At intake**, check each source file for a manifest (see the check
   below). Write the result in the intake log: present, absent, or "not
   validated".
2. **In the cut**, treat the manifest as lost the moment the file is
   re-encoded. Do not copy a source's manifest into another file by hand.
3. **Keep the record outside the file**: the cut note lists each
   generated clip, its tool, date and the digital source type if given.
4. **At export**, a new manifest is made by a signing tool at the last
   step, listing the source clips as ingredients. Which tool signs, and
   with whose certificate, is a decision for the owner (a certificate
   is an account and may cost). Name it in the hand-over. [judgment]
5. **At delivery**, tell the platform or client whether the file
   carries a manifest, and never say "verified" if only presence was
   checked.

## What was run here (14 Dec 2026)

`node skills/quality-reviewer/scripts/c2pa-sniff.mjs` on an FFmpeg-made
MP4 gave `no-marks` and the line "not validated: signature, hashes and
trust list unread". The script finds container marks only; it does not
validate. A manifest-bearing file and a validating reader were not at
hand, so signing and verification are not run. Whether a given editing
seat carries a manifest through an export was not read from its
documentation; check the seat's own page before promising it.

## Trap

Metadata strip on export: a platform upload or a "clean" export preset
may drop the manifest. Test one real export and run the sniff again.

## Choosing

- **Record in the cut note only** fits a film with no manifest to
  keep; does not fit a client who asked for credentials.
- **Sign at the end** fits a finished, locked film where one signing
  step is cheap; does not fit a film still changing, since each change
  breaks the binding.
- **Carry the manifest through the seat** fits only a seat that
  documents it; not assumed. Prove it with one export and a reader.
- **No credentials** fits an internal draft; the disclosure duty is
  still met by the label the compliance pack describes.
