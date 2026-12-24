# Questions: operations-manager, unit M4 (open-source tool depth)

A grader scores each answer against the file named. Tags: [core],
[expert] (a third of the set), [selection] (given a brief, which
approach and why not the others). Technical questions only.

### QM441 [core]
Q: What licences do restic and BorgBackup carry?
Key: restic BSD 2-Clause; Borg BSD 3-Clause. File:
library/m4/backup-restic-borg.md.

### QM442 [core]
Q: What happens with a wrong password in restic and in borg?
Key: restic: "wrong password or no key found"; borg: the passphrase
supplied is incorrect. File: library/m4/backup-restic-borg.md.

### QM443 [core]
Q: What licence is Uptime Kuma, and which file systems are unsupported
for its data?
Key: MIT; network file systems such as NFS. File:
library/m4/status-uptime.md.

### QM444 [core]
Q: Where does Gatus keep history by default?
Key: In memory, lost on restart; `sqlite` or `postgres` persist it.
File: library/m4/status-uptime.md.

### QM445 [core]
Q: Is n8n open source, and is Activepieces?
Key: n8n no (Sustainable Use License); Activepieces community edition
yes (MIT), with `ee` folders paid. File:
library/m4/workflow-open-source.md.

### QM446 [expert]
Q: What failed with the distribution borg package, and what rule
follows?
Key: The 1.2.8 package failed to start with a missing module; test a
distribution package before trusting it. File:
library/m4/backup-restic-borg.md.

### QM447 [expert]
Q: Why is a `du -sk` size gap between the two repositories not a
ranking?
Key: du counts file-system blocks and restic writes many small files.
File: library/m4/backup-restic-borg.md.

### QM448 [expert]
Q: Which three Activepieces values must be non-empty, and why check?
Key: `AP_ENCRYPTION_KEY`, `AP_JWT_SECRET`, `AP_POSTGRES_PASSWORD`; the
helper reports success even if openssl is missing. File:
library/m4/workflow-open-source.md.

### QM449 [expert]
Q: What two defaults would you change in Activepieces for a server with
client credentials?
Key: The unsandboxed execution mode and telemetry on. File:
library/m4/workflow-open-source.md.

### QM450 [expert]
Q: Why monitor from a second server?
Key: A monitor on the same server dies with it and nobody is told; also
watch the monitor with an outside push check. File:
library/m4/status-uptime.md.

### QM451 [selection]
Q: Target is S3-compatible object storage, no SSH server. restic or
borg, and why not the other?
Key: restic: native object-storage backends; borg needs rclone and
extra care. File: library/m4/backup-restic-borg.md.

### QM452 [selection]
Q: Monitoring should be defined as code and reviewed in pull requests.
Which tool, and why not the other?
Key: Gatus (YAML in git); Uptime Kuma is a GUI with a data folder. File:
library/m4/status-uptime.md.

### QM453 [selection]
Q: Public status pages, one per own service on its own domain, in an hour.
Which tool?
Key: Uptime Kuma (status pages mapped to domains); Gatus is not built
for that. File: library/m4/status-uptime.md.

### QM454 [selection]
Q: The provider's snapshots already exist. Is that the backup?
Key: No: one copy at one provider; use it as the first of three, plus an
offsite copy the production login cannot delete. File:
library/m4/backup-restic-borg.md.
