# Playbook: match a re-encoded delivery to its master

Verified: 2026-12-13

## Trigger

A platform or broadcaster re-encoded the delivered ad (lower bitrate,
smaller size, new container) and someone asks to show that the file now
live is the delivered master, that the AI label survived, or why a
partner's detector flagged it. Labels, credentials and the disclosure
record are in [AI-generated content](../../compliance/ai-generated-content.md)
(section "Provenance, labels and the agency's own record"); this file
is the matching method.

## Why a hash cannot do it

A re-encode writes new bytes: file hash, size and bitrate all change
even when the picture is the same. A hash proves a copy of the master
file, never a re-encode of it. What can be shown is that the live file
shows the same pictures in the same order with the same label, and that
any difference is no bigger than a re-encode causes.

## Inputs

The master file and its hash; the delivery record (duration, frame count,
frame rate, size, shot-boundary times, the label's first and last frame);
the disclosure-record line; the live file as served, and how it was
obtained (platform download, ad library, screen capture; write which).

## Choosing

- Delivery fingerprint (shot cuts, mid-frames, label frames, master
  hash) saved at delivery: always; it is the only proof later.
- Probe and compare the live file to the fingerprint: when a platform
  re-encoded; a hash cannot, since a re-encode changes every byte.
- Near alternative: a hash comparison; proves a copy, never a re-encode.

## Steps

1. Fix the delivery fingerprint at delivery, not after: master SHA-256,
   duration, frame count, frame rate, size, the time of each shot cut,
   the mid-frame of each shot saved as a still, the frames where the
   label is on screen. Done when it is saved beside the master. If it
   was not saved, make it now from the master and say so.
2. Probe the live file: duration, frame rate, size, frame count, audio
   channels. Write the differences from the master. A different
   duration or frame count is a finding, not a re-encode effect.
3. Compare shot structure first. Find the live file's cuts; each must
   fall within one frame of the master's, in the same order. A missing
   or extra cut is a different edit. Done when the cut list matches or
   the difference is written with its frame.
4. Compare the label frames and one mid-frame per shot by looking at
   the stills side by side, master scaled to the live size. The visible
   label survives a re-encode if it was drawn into the picture; a label
   that lives only in a caption or in file metadata may not. Done when
   each shot and the label frames carry "same" or a named difference.
5. Score the pictures, with a control. The tools that compare two videos
   frame by frame (SSIM, PSNR, VMAF in FFmpeg) require both inputs at
   the same size and pixel format, compare frames one by one, and expect
   the same number of frames [S97]. So scale and align the master to the
   live file first, trim any start offset, and score the live file
   against the master. VMAF takes the distorted video first and the
   reference second [S97]. Then make the control: re-encode the master
   yourself at the live file's size and bitrate and score that against
   the master the same way. Done when two score series exist.
6. Read the scores against the control, not against a number from
   outside. The live file should score close to the control all through;
   a run of frames far below the control marks an edit or a different
   source there. Write the frames. [judgment: no outside threshold is
   used because platform encoders differ.]
7. Credentials and marks. Check whether the content credential and the
   AI field survived the platform; their absence proves nothing about
   the picture, and the platform may strip them (compliance file). Read
   an invisible mark only with the reader that matches it, recording
   which reader, when, which file and the result; "not found" never
   proves a file is real. Test the master and the live file in the same
   reader and write both results.
8. The partner's flag: a detector's flag on an ad that is labelled as AI
   is expected and says the detector sees generated or edited material;
   it does not say the live file differs from the master. Answer the
   question asked (does the live file match the master, and is the label
   on it) from steps 3 to 6, and say what the flag shows and does not
   show.
9. Write the evidence note: master and delivery fingerprint, how the
   live file was obtained, the probe table, the cut comparison, the
   stills, the two score series, the label check and the reader results.
   Verdict words: "consistent with the master, differing only as the
   control re-encode differs" or "differs at frames x to y". Never
   "identical", never "certified", never "cleared".

## Decision points

- Cut list differs: the platform did not serve the master (a different
  version was uploaded, or the platform trimmed it); find which version
  the upload used from the upload log before any score.
- Label missing from the live file: it was never drawn into the picture,
  or was cropped by the platform; the fix is a new upload with the label
  in the picture; record the rejected state.
- No delivery fingerprint and no master hash: say the match rests on
  pictures and cuts only.

## Quality gate

The control exists; scores are read against it; the verdict uses the
words above; every claim names the file and the reader it came from.

## Failure modes

- Comparing hashes of a re-encode.
- Scoring a 720p file against a 1080p master with no scaling, or with a
  start offset.
- Treating a detector flag or a missing credential as proof either way.

## Effort

Two hours the first time; ten minutes with the fingerprint saved.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
