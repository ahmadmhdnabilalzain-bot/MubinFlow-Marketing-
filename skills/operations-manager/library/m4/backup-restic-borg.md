# Backup with restic and BorgBackup: what was run, and which to choose

Verified: 2026-12-14

Read before choosing the backup program for a server that holds client
data, and with the [restore drill](../g12/restore-and-recovery-drill.md),
which already teaches the restic steps and the drill. This file adds
BorgBackup, a side-by-side run, and the choice. Nothing is adopted;
a storage or hosting cost needs the owner.

## Licences and what they allow

- restic: BSD 2-Clause [S10360]. Backends read from its README: local
  folder, SFTP, HTTP REST server, Amazon S3 or any S3-compatible store,
  OpenStack Swift, Backblaze B2, Azure Blob, Google Cloud Storage, and
  many more through rclone [S10361]. Knowing the password is required
  to read a repository [S10361].
- BorgBackup: BSD 3-Clause [S10362]. Deduplicating, optional
  compression (lz4, zstd, zlib, lzma), authenticated encryption with
  256-bit AES-OCB or chacha20-poly1305, hashing by HMAC-SHA256 or
  Blake3, and remote repositories over `ssh://`, `http(s)://` and
  `rclone:` [S10363]. A borg server needs borg installed on it for the
  SSH route [S10363].
- Both may be used for clients' data and for a paid service. The licence
  places no limit; keep the notice.

## What was run (14 December 2026, scratch folder, Linux)

Data: three random 200 KB files, one Arabic-named folder with a file,
one Arabic-named text file; five files, 586 KiB. Passwords by
environment variable.

restic 0.16.4 (Ubuntu package):

1. `restic init`, `restic backup src --tag m4`: added 587.558 KiB
   stored. After editing one file, a second backup reported 1 changed,
   4 unmodified, and added 2.062 KiB (986 B stored).
2. `restic ls latest` listed the Arabic names correctly.
3. `restic restore latest --target rout`: 7 files and folders, 585.971
   KiB; files landed under `rout/src/`, so the source folder name is part
   of the path.
4. `restic check --read-data`: "no errors were found".
5. `restic forget --keep-last 1 --dry-run`: would remove the older
   snapshot only. A wrong password: "Fatal: wrong password or no key
   found".

BorgBackup 1.4.5 (built from source with pip; the Ubuntu 1.2.8 package
failed to start here with a missing module, `borg.crypto.low_level`,
so a distribution package must be tested before it is trusted):

1. `borg init --encryption=repokey-blake2`; `borg create --stats` made
   archives `a1` to `a3`. An unchanged archive reported 600.04 kB
   original and 0 B deduplicated; three archives together held 1.80 MB
   original in 602.45 kB deduplicated.
2. `borg check --verify-data`: exit code 0.
3. `borg extract` into a scratch folder; `diff -r` with the source:
   identical, Arabic names intact.
4. `borg prune --keep-last 1 --dry-run --list`: kept `a2`, would prune
   `a1`. A wrong passphrase: "Passphrase supplied in BORG_PASSPHRASE ...
   is incorrect."

Not measured: speed on real volumes, a remote repository, a restore
from object storage, the append-only mode. Run them in the first drill.
On-disk size by `du -sk`: restic 1672 KiB, borg 700 KiB for two or
three snapshots of the same data; `du` counts file-system blocks and
restic writes many small files, so this is not a ranking.

## Settings that matter

- Encryption on, key or passphrase in the password vault and one sealed
  copy ([secrets and devices](../g12/secrets-and-devices.md)). With
  borg `repokey` stores the key in the repository: protected only by the
  passphrase; export the key to a second place. Lost key means lost
  data.
- Retention: `--keep-daily 7 --keep-weekly 4 --keep-monthly 12` as a
  starting point [judgment]; always `--dry-run` first.
- Checks: weekly structural check, monthly full read of data.
- Offsite copy the production login cannot delete. Read on
  2026-12-14: restic's `rest-server` has an `--append-only` flag that
  allows new backups and blocks deletion and changes, and its README
  names a hacked source machine as the reason [S13620]. Borg's serve
  page (`master` documentation) restricts a key in `authorized_keys`
  with `--restrict-to-path` and a `--permissions` option [S13621];
  read the value list for your borg version before relying on it.
  Append-only has a price: `prune` cannot run from that login, so
  retention is run from a separate trusted host. For an object-store
  backend, an object lock is the vendor's own feature: read its page
  [unverified].
- Exclude caches and temporary files; include database dumps made by
  the database's own tool, not the live data directory.
- Run by a scheduler with a log that the
  [restore drill](../g12/restore-and-recovery-drill.md) script can read.

## Data location

The repository sits where you put it. For client data the country and
the provider are a contract and data-law question: the agency's counsel
confirms, the managing director decides, and a paid storage plan needs
the owner.

## Trap

Backing up a running database's files and calling it done. A file copy
of a live database can be unusable. Dump first, back up the dump, and
restore the dump in the drill.

## Choosing

- restic fits one binary on any operating system, cloud object storage
  as the target, and a team that wants simple commands. It does not fit
  when the target is a plain SSH server with no restic and you want
  server-side checks.
- BorgBackup fits servers you reach over SSH with borg installed,
  strong compression choices and lean repositories. It does not fit
  object storage without rclone and extra care, and the borg server
  must run borg.
- Near alternative: the hosting provider's snapshots alone. Why not: it
  is one copy at the same provider, restored only by their process.
  Fits as the first of three copies, never the only one.
- Near alternative: rclone sync of the folder. Why not: it copies
  mistakes and deletions forward; there is no version history.
