# Playbook: QC time for mixed files, and a technical-check rejection

Verified: 2026-12-13

## Trigger

A delivery week holds files of different classes (broadcast, cinema,
social) with one lock time and one delivery time; or a broadcaster,
cinema or platform check has bounced a file and approvals already given
are at risk.

## Inputs

The file list with runtimes; the studio's own measured QC minutes per
class (if none, use the starting figures below); the lock and delivery
times; the approval log (who approved what, when, on which version);
the delivery spec. Loudness and caption figures are not here: read
`video-editing` (`loudness-standards.md`, `export-and-delivery.md`).

## Part A: is the window enough?

1. QC minutes per file = runtime x passes + fixed checks. Starting
   figures [judgment]: one real-time pass for every file; fixed checks
   45 to 60 minutes for a broadcast or cinema file (loudness, true
   peak, caption safe area, slate, format), 10 minutes for a social
   file. Replace them with the studio's own record as soon as it
   exists. Done when every file has a figure.
2. Total, then divide by productive hours, not clock hours: one QC
   person gives 6 productive hours a day [judgment]. Worked case, Wahaj
   Auto (fictional): 5 broadcast and cinema files x 60 min = 300; 6
   social x 10 = 60; real time (2 x 30 s, 3 x 60 s, 6 x 15 s) = 5.5
   min. Total 365.5 min = 6.1 hours: one working day.
3. Add the fix loop: assume one file in four bounces [judgment]. Each
   bounce costs its own fix plus its full QC again. Here: 1 bounce =
   say 3 hours fix + 1 hour QC. Total about 10 hours.
4. Lay it on the calendar in working hours. Tuesday 18:00 lock to
   Thursday 12:00 is the Tuesday evening, all Wednesday and Thursday
   morning: about 2 evening hours + 8 + 3 = 13 hours of staff time.
   10 needed of 13 leaves 3 hours, about 23 per cent. Done when
   needed hours, available hours and the margin are written.
5. Decide. Margin under 25 per cent [judgment] with a hard external
   check after delivery: add a second QC person for the broadcast
   files, or move the lock earlier, or deliver the broadcast files
   first and QC social last. Say which, in hours saved.

## Part B: after a technical rejection

6. Name what changed, in one line: "mix gain only", "re-encode only",
   "new music", "picture". Everything below depends on that line.
7. Apply the rule: an approval is an approval of specific content. It
   stands for what did not change and falls for what did.
   - Container, codec, loudness by gain or limiter, slate, captions
     file format: picture, words and sound content are unchanged. The
     picture approval, the script approval and the plan sign-off
     stand. The file is new: new version, new checksum, a changelog
     line, and the person who released the old file releases the new
     one.
   - A mix change that alters balance audibly (a voice lost under
     music), new music or a changed read: re-ask whoever approved the
     sound, and re-run the music clearance record.
   - Any picture or word change: client approval and, for a claim,
     legal again.
8. Inform every approver in one message, whether or not they re-sign:
   what was bounced, what changed, what did not. Done when the log
   shows each approver informed and each re-approval requested.
9. Measure the fix before resubmitting: re-measure the export, then the
   delivered file after upload, because an export step can move
   loudness.

## Decision points

- Slack after the fix = air date - (delivery + the broadcaster's check
  turnaround). If slack is less than one more turnaround, a second
  bounce loses the slot: ask the traffic desk for the turnaround in
  writing today, and ask for a pre-check of the fixed file if offered.
- Other files from the same mix chain: check them before the same
  reject comes back.
- A re-approval that the client takes longer than the slack: tell the
  client the date risk the same day, with the choice (hold the old
  file if the spec allows, or move the slot).

## Quality gate

Hours needed, available and margin written; the one-line change named;
each approval marked stands, falls, or informed; the turnaround and
slack written.

## Failure modes

- Treating every approval as void after a loudness fix, so the week
  is lost for nothing.
- Treating no approval as void after a changed mix.
- Delivering the fixed file under the old file name and checksum.
- Never asking the traffic desk for turnaround.

## Effort

Part A twenty minutes; Part B ten minutes plus the fix.
