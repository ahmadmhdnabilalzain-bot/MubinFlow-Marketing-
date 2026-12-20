# Marks through the chain

Verified: 2026-12-10 (Meta's newsroom text only; every other claim
carries its own tag).

Read when a piece passes through more than one tool and you must say
what tells the viewer it is smart-made, and what will not survive the
trip. Not for deciding whether a label is due: that rule lives in
[compliance](../../compliance/SKILL.md), file `ai-generated-content`.

## 1. Four kinds of mark

- **Visible**: words or a sign in the picture, a spoken line, a
  caption. We make it, we place it, we can test it.
- **Content credentials**: a signed record inside the file, the C2PA
  standard. A model-made file carries the source type
  `trainedAlgorithmicMedia` (C2PA 2.5, the newest version the
  specification site lists, read 2026-12-14) [S18611]. It lives in
  the file, not the pixels.
- **Invisible watermark**: a signal in the pixels or the audio, put
  there by the generator. Which generators add one is in the
  [video-production](../../video-production/SKILL.md) pack; ask the
  host before you assume it.
- **Platform detection**: the platform reads industry-shared signals
  or a self-disclosure and applies its own label [S18610]. It says it
  cannot label every item [S18610].

## 2. What loses each mark

- Visible: a crop to another ratio; a platform interface laid over
  the corner; a re-edit that moves or deletes the layer; a screenshot
  never carries it if it sat outside the screen.
- Credentials: any tool that rewrites the file and does not write the
  credentials again; a re-encode on upload; a screenshot. The C2PA
  specification says a manifest can be stripped from an asset, and that
  a soft binding such as a watermark can lead back to it [S18611].
  TikTok says it auto-labels uploads that carry Content Credentials
  and the creator cannot remove that label [S18609]; YouTube may
  label content that contains C2PA metadata, and that label cannot
  be adjusted [S18608]; whether another platform keeps them was not
  read, so test it in the chain. [judgment]
- Watermark: heavy re-grading, re-generation, some re-encodes. Treat
  it as fragile until tested. [judgment]
- Detection: false negatives and false positives both exist [S18610].
  ElevenLabs says its own classifier does not reliably classify Eleven
  v3 audio and covers only its own audio [S18612].

## 3. Three rules that follow

1. The visible mark carries the disclosure. It is the one mark we
   control from the last frame to the viewer's phone.
2. Credentials and watermarks are evidence for our record and a help
   to the platform. We never remove them (see the rule in
   [media-generation](../../media-generation/SKILL.md)) and we never
   rely on them alone. A tool that drops them is a note to the
   operations manager, not a refusal of the piece.
3. Assume the platform may label the piece whatever we do. Our visible
   label and the native disclosure must say the same thing. On Meta,
   unlabelled realistic AI content that Meta detects can lose
   recommendations from 2 December 2026, and the account can be
   notified that reach is limited (Meta update of 2 December 2026,
   read 2026-12-14) [S18610].

## Choosing

- Photoreal person or event, YouTube or TikTok: set the platform's own
  disclosure and keep the credentials; the auto label cannot be
  taken back [S18608][S18609].
- Meta feed: a visible label plus the platform's self-disclosure, so
  the post is not demoted as undisclosed [S18610].
- Audio only: the classifier is no evidence for a voice from another
  provider or for v3 [S18612]; the ledger is the record.
- A chain with a re-encode hop: test credentials after each hop
  before promising anyone they survive.

## Traps

- Reading "no label shown" as "no mark present": platforms read marks
  the viewer never sees.
- Treating a label that was applied automatically as the creator's
  choice; it cannot be edited out, so check before posting [S18609].
- The earlier readings of the same pages (2026-12-10) are [S23],
  [S24], [S25] and [S26]; the 2026-12-14 readings above replace them.
- Relying on an unread version number: the specification moves; check
  the newest version before writing a rule [S18611].

## 4. The mark ledger

Per piece, per hop, write four answers (the record's section 1):

- What did this tool make or change in the piece?
- Which marks did it add (credentials, watermark)?
- Does its export keep the marks of the file it received?
- How do we know: read in the file, read in the tool's page, or
  assumed?

Hops to list, in order: each generator; any stock or camera original;
the designer or compositor export; the editor export; the colour and
sound passes; the delivery encode for each platform. A hop whose
answer is "assumed" is written `assumed`, never `kept`.

## 5. The chain test (to measure in the first real job)

No paid generation. Use one accepted file already in the client's
store.

1. Pick a model-made still or clip whose credentials the host reader
   shows. Record: marks present at the source.
2. Pass it through each hop of the real chain, one at a time: the
   designer export, the editor export, the platform delivery encode.
3. After each hop, read the file with the host's credentials reader
   and note: credentials present or not; visible label present or not.
4. Pass line: the visible label is intact and readable at 360 px
   wide after the last hop [judgment]. Credentials kept at every hop
   is a bonus, not the line.
5. Record sheet, one row per hop: hop, tool and version, credentials
   (kept, dropped, rewritten), visible label (intact, cropped,
   lost), date, reviewer. Result of the first run: to measure.

If a hop drops the credentials, write it once in `tools.md` for the
host and tell the operations manager; do not stop the piece.

## 6. Mini-example

Rimal Roastery (fictional): a generated still of a pour (generator),
placed into a design layout (designer), exported to 1080 x 1350 PNG,
then to JPEG for Instagram. Ledger: the generator writes credentials
(read in the file); the designer export is `assumed`; the JPEG is
`assumed`. The visible line "Image made with AI" sits in the lower
third inside the 4:5 frame, so it passes the crop rule in
[label the piece](../playbooks/label-the-piece.md). The record says
so; nothing depends on the credentials surviving.

When the standard move is wrong: "the credentials are there, so the
label is covered". A platform may drop them on upload, and a viewer
never sees them. The visible mark is the cover.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
