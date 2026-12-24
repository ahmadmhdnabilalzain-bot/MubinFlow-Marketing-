# Reference: Avid Media Composer and Frame.io, for hand-over

Verified: 2026-12-14. Avid Knowledge Base article read [S16712]; Avid's
High-Resolution Workflows Guide read, but it is the 2019 edition
[S16713], so its menu paths may have moved. Frame.io help pages read
[S16714]. Avid's product pages refuse automated reads (403), so no
price or version is stated.

## When to use

The agency holds no Avid seat (LEDGER 4bv). Read to brief a finishing
house or broadcaster that works in Media Composer, to read an AAF they
send, or to read a client's own Frame.io review. Our review route is the
preview link (5ba); we hold no Frame.io account. Never write that the
agency used either. References are ideas (4gx).

## Avid: what a hand-over depends on

- Two ways to exchange a sequence with Resolve, by AAF [S16712]:
  AMA-linked sources (Resolve links to the original camera files, which
  must sit in its media pool), or rendered MXF (Resolve links to the
  exported media).
- Coming back: render in Resolve with the Avid AAF preset, choose a DNxHR
  codec before the resolution, put the graded MXF in the Avid MediaFiles
  MXF numbered folder, rebuild the database files (.pmr and .mdb) if the
  folder already existed, then import the AAF [S16712]. Choosing
  "None" for the preset is how other formats such as DPX are reached.
- DNxHR families: LB (low bandwidth), HQ, HQX (10-bit) and 444 (cinema)
  for high-resolution projects; for HD offline, DNxHD 36 is acceptable,
  and a finishing pass should go to DNxHD 145, 220 or 220x [S16713].
- Reel ID: a clip with no reel or tape ID breaks the relink or conform
  downstream. For camera-raw material the guide says do not apply an
  Avid Tape Name, which interferes with the relink during conform; put
  the barcode or asset number in the Camroll column [S16713].
- Premiere's AAF does not relink on its own in Avid; use Batch Import
  [S16704]. Transitions need clips at least as long as the transition.
- Dynamic Media Folders transcode a bin in the background while the
  sequence is built from AMA-linked clips; relink to the transcoded
  resolution after [S16713].
Starting point: ask the Avid house for its project settings and its
media drive layout before any AAF is written; confirm reel names. [judgment]
Trap: sending an AAF without the source media list; the editor cannot
tell if the clips are AMA or MXF. Always send both.
When to depart: a cut that needs only picture reference goes as a
ProRes or DNxHR file with burned timecode, not an AAF.

## Frame.io: review and delivery [S16714]

- Web upload: up to 500 assets at once, 250 folders, folders 10 levels
  deep, 10 queued jobs; the Transfer App v1.2.0 or higher lifts those
  limits. The size limit per asset is 5 TB; no pre-compression is needed.
- Viewable types: all common video, image, audio, PDF and Office files;
  QuickTime with H.264, H.265, Motion JPEG and ProRes; other files upload
  but offer download and share only.
- Premiere 25.6 and later has the V4 panel built in: browse, import with
  folder structure as bins, export the current sequence, copy a share
  link, see comments as markers and jump to them, and stack versions.
  V3 accounts are greyed out in the panel.
- Resolve and other editors reach Frame.io by web upload; the panel is
  Premiere's.
Choosing: Frame.io fits a client who reviews on a phone or laptop and
comments on frames; it does not fit a review that must stay off third-party
servers, nor a client that cannot make an account: send a watermarked file
and take comments in a sheet. Check that review links are set private.
Trap: a version uploaded as a new file instead of stacked loses the
comment history; stack or say so.

## Choosing

- Avid: fits a broadcaster or a finishing house with a Media Composer
  seat and shared storage. It does not fit a one-editor social film.
- AAF to Avid: fits a conform and a sound hand-over. Not for a cut with
  heavy effects; render those and send the media.
- DNxHR HQX or 444: fit a grade or VFX hand-back; LB fits offline only.
- Frame.io: only where the client already reviews in it; otherwise our
  preview link (5ba).
- The nearest alternative to Avid for a finish is Resolve
  ([Resolve reference](resolve-edit-page.md)).

Related: [Premiere reference](premiere-and-ae-reference.md),
[interchange reference](../h9/interchange-reference.md),
[index](index.md).
