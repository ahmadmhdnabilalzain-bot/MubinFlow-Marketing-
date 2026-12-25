# Restore and recovery drill

Verified: 2026-12-14

Trigger: set up backups; every quarter; after any change of storage,
tool or person. A backup nobody has restored is a hope, not a backup.
Not legal advice; client contracts and the data protection law set
retention, the agency's counsel confirms.

## Rule

State two targets per system: recovery point (how much data may be
lost, in hours) and recovery time (how long it may be down, in
minutes). Prove both by restoring into a scratch place, comparing
with the source and timing it. Log the result; apply by reading
`scripts/restore-check.mjs` on the log.

## Starting point: backups with restic

restic is an encrypted backup program under the BSD 2-Clause licence;
its README warns that losing the repository password makes the data
irrecoverable [S6703]. The commands below were run on 14 December
2026 with restic 0.16.4 on Linux, in a scratch folder, with three
files of about 260 KB each:

1. `restic init` creates the repository (password from the
   `RESTIC_PASSWORD` variable or a file, never in a script).
2. `restic backup <folder>`: 791.534 KiB processed, 792.779 KiB
   stored; a second run reported `0 new, 0 changed, 3 unmodified`.
3. `restic check` and `restic check --read-data`: "no errors were
   found" (the second reads every stored block; use it monthly, the
   first weekly).
4. `restic restore latest --target <empty folder>`: restored in under
   a second; `diff -r` of the source and the restored folder was
   identical. The folder restored as `<target>/src`, so check the
   path layout in your first drill.
5. `restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12
   --prune` applies a retention rule; run it with `--dry-run` first,
   as done here, and read what it will keep.

Copy the repository offsite with rclone (MIT licence) [S6711]. Keep
the repository password in the password vault and one sealed copy with
a second authorised person ([secrets and devices](secrets-and-devices.md)).

## Steps

1. List systems; give each a recovery point and time (the managing
   director signs them).
2. Backup design: three copies, two kinds of storage, one offsite;
   one copy that the production login cannot delete (a separate
   credential, or write-only).
3. Schedule: daily backup, weekly check, monthly full read-check,
   quarterly drill.
4. Drill: pick a system; restore to a scratch place using only the
   runbook; time it from "start" to "usable"; compare counts and a
   sample of files by hash; open a restored file in its tool.
5. Log: date, system, snapshot, minutes, result, who, what broke.
6. Run the check script on the log (below); open a fix for each finding.

## Quality gate

- Both targets met in the last 90 days, with a passing, timed drill.
- Restore used only the runbook and the vaulted password.
- Repository password known to two people.
- Retention matches the contract and the law of the day; deletion
  proven by a restore attempt of a removed snapshot.

Trap: a restic repository on the same disk or login as production: one
mistake or one attacker deletes both. Keep a copy the production
login cannot delete.

## Checker and worked log

`scripts/restore-check.mjs log.json` takes `now`, `backups`,
`drills`, `rpoHours`, `rtoMinutes`. It reports an old good backup, no
passing restore test, a test older than 90 days, or a restore slower
than the target. Run on the three-case test in
`scripts/restore-check.test.mjs`: a 54.0 h old backup, a 165-day-old
drill and a 200 min restore gave three findings.

## Choosing

- restic to a bucket: fits file and database dumps, encrypted by
  default. Not for a live database without a dump first. Why not
  copy files by hand: no check, no retention, no proof.
- Cloud-vendor snapshot only: fits a machine image. Why not alone:
  the same account can delete it; keep a second copy.
- Sync tools (rclone) as backup: why not: deletions sync too; use
  it to move a restic repository, not instead of one.
