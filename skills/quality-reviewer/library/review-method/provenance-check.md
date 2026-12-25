# Provenance checks: C2PA manifests, watermarks and what a file can prove

Read when a file arrives with a claim about where it came from ("shot on
site", "made with a licensed tool", "not AI") or when the label duty
needs to know whether a file is smart-made. A file's own marks can support a
claim; they can almost never prove it. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(Node, `scripts/c2pa-sniff.mjs`, FFmpeg 6.1.1); [unverified] not read.

## What was read, run and not run

- Read: the C2PA technical specification, version 2.1 [S7506], and on
  2026-12-14 version 2.5, the newest the site lists [S18611]: manifests,
  hard and soft bindings, the well-formed, valid and trusted states, the
  JPEG APP11 and PNG `caBX` carriers. Nothing here changed between the two
  versions. SynthID was read today on Google's own page [S21001]: an
  invisible watermark added when the content is made, in images, video,
  audio and text, built to survive cropping, filters, frame-rate change and
  lossy compression, and in audio noise, MP3 compression and speed change.
  Those are the maker's design claims, not a test result.
- Run here: `c2pa-sniff.mjs`, a presence check that looks for the marks
  the specification names. On a plain JPEG and a plain PNG it found none.
  On a JPEG with a hand-made APP11 segment carrying a `jumb` label (a test
  fixture, NOT a real signed manifest) it found the marks; re-encoded with
  FFmpeg the marks were gone; copied with `-c copy` they stayed [run
  here]. `ffprobe` on the plain JPEG showed no tags.
- Not run: signature and trust validation. That needs a validator such as
  the open-source c2patool or an online verifier; none is installed, so
  none was run and the row is held (a paid one needs the owner). No
  SynthID detector was run.
  Google's page says the SynthID Detector portal is now open to everyone,
  and that Gemini, Search and Chrome check an uploaded file; it reads marks
  from Google and partners it names (OpenAI, NVIDIA, Kakao; Apple "soon")
  [S21001]. A negative result is silence, not proof of no AI.

## 1. What each mark is

- A C2PA manifest (shown to users as Content Credentials) is a signed
  record of a file's history: who made it, with what, what was done
  after. It sits inside the file (in a JPEG, APP11 segments carrying a
  JUMBF box; in a PNG, a `caBX` chunk) or beside it as an external
  manifest [S7506].
- A hard binding is a cryptographic hash of the file's bytes; if the
  bytes change outside the manifest, validation fails [S7506].
- A soft binding is a content identifier that is not unique: a
  fingerprint, or an invisible watermark; it can find the manifest again
  after the file lost it [S7506].
- A watermark such as SynthID is separate: it sits in the pixels or the
  audio and survives many edits; only its owner's detector reads it
  [S21001].
- Plain metadata (EXIF, XMP, an `encoder` tag) is unsigned and can be
  edited by anyone. It is a hint.

## 2. What validation means

A manifest is [S7506]:
- Well-formed: it follows the specification.
- Valid: well-formed, unmodified since signing, and its signature
  validates.
- Trusted: valid, and the signer's certificate chains to a trust list the
  validator accepts.
Each includes the one before. "Valid" says the signer made these claims
and the file matches; it does not say the claims are true. "Trusted" says
the signer is on a list, not that the content is honest.

## 3. The method

Rule: find, validate, record, and never over-read.

1. **Fix the file.** Record the SHA-256 and the size (`sha256sum`).
   Done when the hash is in the record. A re-saved file is a new file.
2. **Read plain metadata.** `ffprobe -show_format -show_streams` for a
   film, an image viewer's data panel for a still. Done when the tags
   found are written, including "none".
3. **Look for a manifest.** Use the supplied output of
   `scripts/c2pa-sniff.mjs` (exit 0: marks found, 1: none); you have no
   command line, so with none write `held for machine check`. Done when the
   result is written as "marks found" or "none found". It never says valid.
4. **Validate** a found manifest with an approved validator or an online
   verifier; write the validator, its version, the date and its state
   (well-formed, valid, trusted, or failed with the reason). Without a
   validator: `held: manifest present, not validated`.
   The clauses, the status codes as spelled and the run-time check list
   are in [C2PA validation](c2pa-validation.md).
5. **Check a watermark** only through its owner's route, and
   write the date, the file hash and what came back. Not checkable by
   machine here.
6. **Reconcile** with what the claim says. A claim of "not AI" needs more
   than an absence of marks.

Trap: absence as proof. Marks are stripped by most re-encodes, screenshots,
re-exports and platform uploads [run here]. "No manifest" means "no
evidence either way". Never write "no AI used" from a clean sniff.

Trap: presence as proof. A valid manifest names a signer and its
declarations; a signed file from an AI tool says it was made by that tool;
a manifest of a camera says the camera signed it. Neither tells you the
scene is true.

Trap: the screenshot. A file whose marks were removed and then signed by
an editing tool has a valid manifest of the editing, with the earlier
history missing; read the ingredients and the actions, not only the state.

## 4. What to do with the result

Finding, reading, action:
- Valid manifest with an AI-tool action recorded: AI generated or edited.
  Label it ([label the piece](../../playbooks/label-the-piece.md)).
- Valid manifest, camera signer, no AI action: supports a capture claim.
  Note it; still read the content.
- Marks found, not validated: unknown. Hold the "not AI" claim; validate.
- Failed validation: the file changed after signing. Ask the supplier
  for the original.
- No marks, supplier says "shot": no evidence. Ask for the raw files or
  a shoot record.
- Watermark found by the owner's detector: the owner's tool made or edited
  it. Label; record the date and hash.
- No marks and no watermark found: nothing learned. Do not state a
  negative.

Disclosure duties and the wording are the compliance pack's
([smart-made content](../../../compliance/ai-generated-content.md)); this
file says what the file can show.

## 5. Choosing

- **A supplier's stock or customer footage with a "not AI" claim:** the full
  method; the claim rests on raw files or a record, with the manifest as
  support.
- **Our own generated output going to a client:** the disclosure record
  from the tool's own report; the manifest check confirms the tool wrote
  one and that the final export kept it. An export that stripped it is
  noted, and the label is applied from the record, not from the file.
- **A viral or news-like image in a brief ("use this"):** provenance
  first, rights second; hold until the origin is known.
- **A platform-delivered file:** expect the marks gone; do not read the
  absence as a fault.
- Rejected here: a "deepfake detector" score as a provenance answer. A
  classifier's guess is neither a signature nor a record, and its error
  rate on new tools is not known to this pack.

Worked example (invented): Khalij Real Estate Studio supplies 8 stills
"photographed by us". The method: hash all 8; ffprobe-style tags show a
camera model on 5 and nothing on 3; the sniff finds no marks on any. The
verdict: capture claim supported on 5 by plain tags only (unsigned, a
hint), nothing on 3. Action: ask for the raw files of the 3 and the shoot
date, hold the "photographed" wording for those, no AI conclusion drawn
either way.

## 6. Traps

- A presence sniff is not validation: a hand-made segment can carry the
  label. Only signature and trust validation says "valid" or "trusted".
- A stripped manifest is a fact about the chain, not about the content
  [S18611]; a soft binding may recover it.
- A platform's auto label is applied from the credentials it reads and
  cannot always be removed by the poster [S18609][S18608].
- A spec version quoted from memory: read the newest on the day
  [S18611].
