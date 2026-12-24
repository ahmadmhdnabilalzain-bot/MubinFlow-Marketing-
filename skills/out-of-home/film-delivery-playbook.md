# Delivering a film to a screen network

Verified: 2026-12-10

Playbook for the film editor and graphic designer. Advice only: outdoor
adverts are not a service we sell (4vi): the steps are advice to the
client or their supplier, and we send nothing to an owner.

## Trigger

An approved master and a confirmed spec sheet from the owner (see
[Reading a spec sheet](reading-a-spec-sheet.md)).

## Inputs

Approved master; written spec; claim and licence lines cleared;
trigger map if variants exist.

## Steps

1. Conform the frame. Match the native resolution and aspect ratio
   exactly, even pixel counts [S11][S14]. Done when the export preview
   shows no letterbox bars.
2. Set the length. Cut to the owner's spot length, not near it. Done
   when the duration reads exact on the exported file.
3. Check safe areas. Keep type inside the owner's safe area, or 10
   per cent in from each edge when none is given [judgment].
4. Set frame rate. Use the owner's rate; if absent, 30 fps [S14]. Render
   the master at that rate. Never reach it by repeating frames
   [judgment].
5. Encode. MP4, H.264, RGB, bitrate under the owner's cap; PX uses
   under 5,000 kbps [S14]. Example command (judgment, owner's values
   win):
   `ffmpeg -i master.mov -c:v libx264 -b:v 4000k -r 30 -an out.mp4`
   `-an` strips audio. Done when the file size is under the cap.
6. Remove audio. Delete the track, not just mute [S15][S21].
7. Verify. Check resolution, duration, fps, codec and size with a media
   inspector; record in the hand-off. Done when each matches the sheet.
8. Review on a large display at distance, or on a phone at arm's length
   against the squint test. Run the loop on repeat for the seam.
9. Name the file by the owner's rule; if none, use
   `client_campaign_site_WxH_len_version_date.mp4` [judgment]. Match the
   measurement pack's naming for campaign ids.
10. Send through the owner's portal or exchange; keep the receipt. Done
    when the owner confirms receipt in writing.
11. Log the approval round and dates ([Approvals](approvals-and-permits.md)).
12. After approval, ask for a screen photo or test-play proof before the
    flight date.

## Variants and programmatic

- One file per variant; each approved [S14].
- On an exchange, the first bid locks the file; do not swap behind a
  tag. Tags must be plain display or VAST; VPAID is not supported for
  out-of-home and verification wrappers do not work [S14].
- HTML5 only if the owner's sheet says so and pre-approval is given
  [S12].

## Quality gate

[Review checklist](review-checklist.md) passed, plus the delivered file
itself (the copy as sent) read again with the media inspector.

## Output

The delivered file set, the verification record, the owner's receipt
and approval, and the proof request. No catalogued artifact id applies;
the output is this record.

## Failure modes

- Spec changed after build. Detect: ask the owner on delivery day if
  anything changed.
- Audio track still in the file. Detect: inspector shows a stream.
- Colour shift because of an RGB profile mismatch. Detect: compare to
  master on a calibrated display.
- Late file. Budget two days over the owner's stated lead time [S14].

## Effort

A single site and spot: half a day plus approval time. Ten variants:
two days plus approvals.

## Choosing

Craft practice [judgment]; confirm with the media owner.

- One owner, one face: deliver exactly its sheet, named as it asks.
- Several owners: one master at the strictest spec, then a conversion
  per owner, each named and checked.
- A static fallback frame: always include it, so a failed play shows a
  normal ad.
- A late change: re-issue the whole set with a new version name.
