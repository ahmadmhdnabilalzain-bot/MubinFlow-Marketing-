# Example: Sahar Studio chooses backup and status tools

Verified: 2026-12-14

Invented agency: Sahar Studio, Abu Dhabi. One server holds the client
portal's database and uploads (about 40 GB) and a Docker-based task
tool. The operations manager's brief: "daily backup, offsite copy,
restore inside 30 minutes, and tell us before a client does if a site
falls over."

## Choice

- Backup: restic, with object storage as the offsite target. Why not
  borg: no SSH server with borg is available, and the target is object
  storage ([backup](backup-restic-borg.md)). A database dump runs first;
  restic backs up the dump and the uploads folder. Cost of the storage
  plan needs the owner; the memo names it.
- Status: Uptime Kuma on a second small server for per-client status
  pages and push monitors for the backup job; Gatus is kept in reserve
  for configuration kept in git ([status](status-uptime.md)).
- Workflow: none for clients now; n8n stays internal
  ([workflow](workflow-open-source.md)).

## The log check

After the first quarterly drill the operations manager runs
`node scripts/restore-check.mjs backup-log.json` on this log:

```json
{"now":"2026-12-14T09:00:00Z","rpoHours":24,"rtoMinutes":30,
"backups":[{"at":"2026-12-13T02:00:00Z","ok":true},
{"at":"2026-12-14T02:00:00Z","ok":true}],
"drills":[{"at":"2026-09-01T10:00:00Z","ok":true,"minutes":18}]}
```

It prints: FIX: last passing restore test 103 days ago, limit 90.
The newest backup is 7 hours old (inside the 24-hour target) and the
last restore took 18 minutes (inside 30), but the drill is stale. The
fix: schedule the next drill within a week and move the quarterly
reminder to 80 days.
