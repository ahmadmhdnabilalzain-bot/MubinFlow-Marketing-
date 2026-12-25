# Measured QC run for a finished film: brief to hand-in

Read when a film file arrives for the audit and the verdict needs
numbers. It sits under
[audit a finished film](../../playbooks/audit-finished-film.md):
that playbook owns the verdict, this one owns the measured lines. The
eye pass comes first and may not be raised by a clean run
([the critique](../../frameworks/the-critique.md)). Verified: 2026-12-13.
Rules and numbers: [measured QC](measured-qc.md),
[video metrics](video-metrics.md),
[artefact guide](artefact-guide.md),
[timed text](timed-text-conformance.md).

## Steps

You have no command line: these commands are run by the
host or by someone with the tools. Ask for their output; with none,
the row is `held for machine check`, never a pass.

1. **Take the inputs.** The file as delivered, the brief, the platform
   list, the client's contract lines on loudness and captions, the cut
   sheet, the master (for a re-encode), the subtitle files. Done when each
   is named; a missing one is `held: <input>`, never assumed.
2. **Write the eye pass.** Level, idea, weakest thing, from frames and
   the viewer's report. Done when it is on the record before any command.
3. **Probe.** No gate probes files: read `scripts/probe-report.mjs` for the
   platform's spec. Done when each line reads pass, fail or held and the
   colour tags are named. A fail here goes back before step 4: measuring a
   wrong-rate file wastes the run.
4. **Detect.** Black, freeze, field order (real footage only), levels,
   silence, loudness with true peak. Done when each detector's command,
   threshold and result are on the record and each hit is matched to the
   cut sheet as wanted or not wanted.
5. **Sync.** Offset against the window that fits the delivery (edit rule
   for social, R37 for broadcast). Done when the offset in ms is written
   with the window named.
6. **Compare** (only for a re-encode or a rescale). Score the delivered
   file against the master: VMAF where the host lists `libvmaf`, else
   SSIM and PSNR, with the minimum frame. Done when a control pair and a
   known-bad pair ran first.
7. **Frames.** Grab frames at the faults the detectors found, after each
   cut, and at the darkest scene; look at 200 per cent for the named
   artefacts. Done when each artefact is named by the guide or cleared.
8. **Timed text.** Run the conformance reader on each text file in each
   language. Done when each row shows the count of failing cues.
9. **Write the hand-in.** The measured lines sit in the film template
   ([film review](../../templates/review-finished-film.md)): each with
   value, command, threshold, verdict. Anything not run says why.

## Quality gate

A measured run is accepted into the verdict only if all hold:

- Every number has its command and file name beside it.
- The control file gave the known answer (a clean file for detectors; a
  copy for a metric).
- Each fail names a fix owner and one change; none says "improve".
- No line says a person watched or listened; no measure was used to raise
  the level.
- Held lines name what is missing (a tool, an input, a reader panel).

## Choosing the route

- A 20 second social film, one platform: steps 1 to 5 and 7 only. A
  VMAF run is waste; the platform will re-encode anyway.
- A hero film delivered to several platforms from one master: all steps,
  and step 6 on each platform's own output, because each recompresses.
- A film built from generated clips: add the fault catalogue at step 7;
  the detectors cannot see a morphed hand.
- A broadcast or cinema delivery: sync against R37, loudness against the
  broadcaster's number, and hold the rows this pack cannot run (HDR,
  IMF, DCP) for the film editor or the owner.
- A rush: steps 3, 4 and the loudness line are the floor; name the rest
  `held` ([under a deadline](../../playbooks/review-under-deadline.md)).

## Worked example A (invented): Sidr Bakery, 25 second Ramadan reel

Brief: vertical 9:16, Instagram and TikTok, Arabic caption burnt in plus
an SRT, 25 fps. Probe against `{"width":1080,"height":1920,"fps":25,
"sampleRate":48000}`: frame rate pass, size pass, colour tags fail
(untagged), which the editor re-exports with BT.709 tags. Detectors: one
`blackdetect` hit at 24.0 to 25.0 s, matched to the cut sheet as the
planned fade; `freezedetect` clear; loudness I -15 LUFS against the
client's -14 target: within the stated tolerance. Sync: 40 ms late on the
voice-over, edit rule one frame at 25 fps: pass at the limit, noted.
Timed text: 2 of 9 cues over 17 characters a second; fix list names cue
numbers 4 and 7. Verdict: return for tags and two cues; chosen route
"floor plus text", rejected a VMAF run because Instagram re-encodes, and
rejected the broadcast sync window because the file never airs.

## Worked example B (invented): Marsa Cycle Club, 90 second brand film

Master plus three platform files. Full route. Probe: all pass. Detectors:
a freeze of 1.2 s at 51 s that is not on the cut sheet (a held last frame
of a generated shot): fail, one change, re-time the shot. Sync 8 ms: pass.
VMAF not available on the host: the YouTube file's SSIM All 0.986 and PSNR
minimum 31 dB against the master, with the frame at 38.4 s named for the
low value; row `VMAF held for machine check`. Timed text: English and
Arabic SRTs clean. Verdict: return for the freeze; accept the rest.

## Limits

This run reads files. It does not clear a film for release, sign a
document or approve rights; those stay with their owners.
