# Playbook: keep generated sources with the delivered master

Verified: 2026-12-14

## Trigger

The film is delivered and approved and someone wants to delete the
generated source clips ("the master is safe", "free up storage"), or a
client asks what we keep and for how long. Close-out steps are in
[close out and archive](close-out-and-archive.md); this file decides
what the generated sources are worth and what may go.

## Why the master is not enough

- A generated clip cannot be made again on demand: the same words give a
  different clip, a seed is best effort, and a model version can be
  retired [judgment]. A deleted source is gone.
- What the master cannot give: a new language caption timing that needs
  a different cut; a new shape (a 4:5 or 9:16 from a source with spare
  frame); a repair of one shot; an extension for a Ramadan re-run; a
  clean plate behind a title.
- Provenance: keep the original file and the generation record
  (`compliance`, `ai-generated-content.md`, "Provenance, labels and the
  agency's own record"). A master with no sources and no record cannot
  show what the AI did.

## Steps

1. Count, from the locked timelines, which source clips every delivered
   version uses. Done when each clip is marked used or unused, and the
   used count is a number. Worked case, Sahra Fashion (fictional): 140
   clips, 41 used in some version, 99 unused.
2. Keep the used clips with their records: model and version, request,
   settings, seed if shown, reference ids, the accept rows, the
   Content Credentials and the licence row. Done when each used clip has
   one record line.
3. Keep the passes the master was built from (grade, sound, composite),
   the locked timelines and the caption sources: they are the sources of
   a re-time. Retention periods are in `video-editing`
   (`media-management.md`): sources 12 months from delivery or the
   contract term if longer, masters 24 months, project files and licences
   contract term plus 12 months; all [judgment] to confirm in the
   contract.
4. Keep one line for each rejected try (the cause and the changed
   input), not the file.
5. Unused clips: move to cold storage with a delete-by date. Deleting
   them is deletion of live data: propose it, with the numbers, to the
   Creative Director, who takes it to the `managing-director` to settle;
   do not do it. Done when the
   proposal names the count, the space freed and the date.
6. Proxies and caches go at close, with no approval needed.
7. Run the restore test (close-out step 5) before any unused clip
   goes. Done when it reads pass.

## Decision points

- A claim that the film is "fully generated" depends on the sources and
  records: see [claims and samples](review-claims-and-samples.md).
  Deleting them removes the ability to check it.
- The client asks for the sources: hand a copy; the licence row says
  what the client may do with them.
- Space is the real limit: move used sources to the cheaper, slower
  tier, never delete them first.

## Fit a budget

Read when the storage budget is cut ("budget halved", a size in GiB or
GB) and the archive must still fit.

1. Convert the budget to the unit the files use (GiB or GB; say which:
   1 GiB is about 1.074 GB). Done when both sizes carry the same unit.
2. Take out what the records show was never used (stills, proxies);
   that is the base. Done when the removed size is a number.
3. Price three plans: all kept whole; all trimmed to used frames plus
   handles; and a mixed plan, one copy whole and the rest trimmed. Text
   records cost almost nothing: a spare after the trimmed set can fund
   one whole copy of the accepted clips. Done when each plan has a size.
4. Read `scripts/archive-fit.mjs <plan.json>`; pick the safest plan that
   fits and state the loss each plan accepts (a re-time from a trimmed
   clip needs frames the handles do not hold). Done when one plan is
   named with its loss.
5. Sign-off goes to the Creative Director; deletion is proposed with
   the numbers to the Creative Director for the `managing-director`
   (4gi). Done when both notes are sent.

Worked case (invented): Marsa Dhow Cruises, budget cut to 60 GB, files
in GiB. 60 GB is 55.88 GiB. Never-used stills and proxies, 14.5 GiB,
are already out. Whole: 60.5 GiB, over. Trimmed: 20.5 GiB, fits with
35.38 spare. Mixed plan: accepted clips whole (20), the rest trimmed
(12), records 0.5: 32.5 GiB, fits with 23.38 spare. Pick the mixed plan:
it is the safest that fits, and it accepts only that a re-time of a clip
that was not accepted may need a new shot. Send the sign-off to the
Creative Director, with the deletion numbers for the managing director.

## Output

The retention note in the hand-over note: used clips kept (count, where),
unused clips cold-stored (count, delete-by date, proposal sent to the
Creative Director for the managing director),
rejected-try lines kept, restore test result.

## Quality gate

Used and unused counted from timelines, not guessed; every kept clip has
a record; no deletion made before the managing director has settled it.

## Failure modes

- Deleting sources and finding the Arabic version needs a re-time.
- Keeping clips with no record, so provenance cannot be shown.
- Counting the unused clips from file names instead of timelines.

## Effort

An hour a film once the timelines are open.

## Choosing

- **Keep all sources** fits a film that claims to be "fully generated" or
  has a disputed fault; **keep the used sources only** fits a tight
  budget with no claim.
- **Move to the cheaper, slower tier** before deleting anything.
- **Hand a copy to the client** goes through the `account-manager`; the
  ask is the client's words (`other`, "Client's words:"); the licence row
  says what they may do with it.
