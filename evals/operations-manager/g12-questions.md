# Questions: operations-manager, unit G12 (security, AI ops, admin), part 1

A grader scores each answer against the file named. Tags: [core],
[expert] (a third of the set), [selection] (given a brief, which
approach and why not the others). Technical questions only.

### QG1 [core]
Q: What two targets are set per system for recovery?
Key: A recovery point (hours of data that may be lost) and a recovery time
(minutes of downtime), both proven by a timed restore. File:
library/g12/restore-and-recovery-drill.md.

### QG2 [core]
Q: What does restic's README warn about the repository password?
Key: Losing the password means the data is irrecoverably lost; keep it in the
vault and with a second person. File: library/g12/restore-and-recovery-
drill.md.

### QG3 [core]
Q: Which restic command reads every stored block, and how often is it run?
Key: `restic check --read-data`, monthly; plain `restic check` weekly. File:
library/g12/restore-and-recovery-drill.md.

### QG4 [expert]
Q: In the pack's drill a restore landed under the target as src. What does
that teach?
Key: Check the path layout in the first drill and write it in the runbook; a
restore is proven only with diff or hashes against the source. File:
library/g12/restore-and-recovery-drill.md.

### QG5 [expert]
Q: A backup log shows a 54-hour-old good backup against a 24-hour target. What
does restore-check report?
Key: Newest good backup is 54.0 h old, target 24 h; failed backups do not
count as good. File: library/g12/restore-and-recovery-drill.md.

### QG6 [selection]
Q: A team wants to rely on rclone sync as its only backup. Accept?
Key: No: deletions sync too, so a deleted file vanishes from the copy; use
rclone to move a restic repository offsite. Why not sync alone: no history and
no check. File: library/g12/restore-and-recovery-drill.md.

### QG7 [core]
Q: What four facts does every secret have?
Key: An owner, a vault, a rotation date and a place it is used; if any is
unknown treat it as exposed. File: library/g12/secrets-and-devices.md.

### QG8 [core]
Q: What licence is Vaultwarden under and what does it serve?
Key: AGPL-3.0; a Bitwarden-compatible server for self-hosting. File:
library/g12/secrets-and-devices.md.

### QG9 [expert]
Q: What does SOPS do and under which licence?
Key: Encrypts the values in a file while leaving keys readable so diffs show
what changed; Mozilla Public License 2.0. File: library/g12/secrets-and-
devices.md.

### QG10 [core]
Q: When are keys rotated?
Key: Every 90 days for high-value keys, at once on a leaver, a leak or a
vendor breach. File: library/g12/secrets-and-devices.md.

### QG11 [selection]
Q: A three-person agency with no one to patch servers needs a password
manager. Self-hosted server?
Key: No: an unpatched vault server is the largest single risk; choose an
offline vault file or a cloud-managed vault that needs the owner. Why not
self-host: no operator. File: library/g12/secrets-and-devices.md.

### QG12 [core]
Q: What are the same-day leaver steps?
Key: Disable email and sign-on, revoke vault access, rotate shared secrets the
person knew, transfer ad-account roles, recover devices, log it. File:
library/g12/secrets-and-devices.md.

### QG13 [core]
Q: What is the evidence rule for a security control?
Key: A control without evidence does not exist for a questionnaire; keep
policy, last check, export, date and name per control. File:
library/g12/security-controls.md.

### QG14 [expert]
Q: Does the control list claim certification?
Key: No; it follows the shape of a standard without claiming any certification
and says so. File: library/g12/security-controls.md.

### QG15 [expert]
Q: What goes in a penetration-test scope?
Key: Systems, dates, source addresses, exclusions, written permission from the
owner, tester terms and insurance, window, contacts, retest and report format;
vendor systems need the vendor's permission. File: library/g12/security-
controls.md.

### QG16 [selection]
Q: A client asks for a security certificate the agency lacks. Copy a
100-control standard now?
Key: No: build the 25-control list with owners and evidence first, then judge
certification cost, which needs the owner. Why not copy: unowned controls rot
and make false answers. File: library/g12/security-controls.md.

### QG17 [core]
Q: What grades does the vendor register use and what sets them?
Key: A, B, C by the worst data held, raised one level for a vendor with no
exit route; A reviewed every 6 months. File: library/g12/vendor-risk-
register.md.

### QG18 [expert]
Q: What is the licence status of n8n and why does it matter?
Key: Source under the Sustainable Use License, not open source; .ee. files
need an enterprise licence; read what internal use allows and record it. File:
library/g12/vendor-risk-register.md.

### QG19 [core]
Q: What three tests choose an open-source tool?
Key: Licence fits the use, upkeep (last release, issues, maintainers) and fit
with the settings you can run. File: library/g12/vendor-risk-register.md.

### QG20 [selection]
Q: A team of 12 with 25 vendors: GRC platform or sheet?
Key: A sheet: under about 60 vendors the cost and upkeep of a GRC tool exceed
the benefit. Why not the tool: paid GRC needs the owner. File:
library/g12/vendor-risk-register.md.

### QG21 [core]
Q: Why pin the exact model id?
Key: A name like latest can change behind the name; pinning makes a version
reproducible and lets drift be separated from your changes. File:
library/g12/prompt-and-eval-ops.md.

### QG22 [core]
Q: How many starting cases for a regression set and what grows it?
Key: Thirty cases covering normal, hard, edge and past failures; every
production failure becomes a case. File: library/g12/prompt-and-eval-ops.md.

### QG23 [expert]
Q: A model grader agrees with people on 70 per cent of 20 calibration cases.
Use it?
Key: No: below 80 per cent agreement do not trust it; use exact or rule checks
instead; no person review is added to a client step. File:
library/g12/prompt-and-eval-ops.md.

### QG24 [expert]
Q: What is the gate for a new prompt version?
Key: No case that passed before may fail; the fixed core passes 100 per cent
and the graded set at least the old rate. File: library/g12/prompt-and-eval-
ops.md.

### QG25 [selection]
Q: A risky prompt change for a live client task: straight switch or shadow
run?
Key: Shadow run: the new version runs beside the old, only the old is used,
then compare. Why not a straight switch: no safe comparison. File:
library/g12/prompt-and-eval-ops.md.

### QG26 [core]
Q: What fields does every agent run trace hold?
Key: Run id, task, client, prompt version, model id, redacted tool calls,
tokens, cost, time, result and sign-off outcome. File: library/g12/ai-run-
observability.md.

### QG27 [expert]
Q: Which alerts does the pack set for cost and loops?
Key: Daily cost over 1.5 times the 7-day average and a repeated identical call
over 3 times in a run. File: library/g12/ai-run-observability.md.

### QG28 [core]
Q: What licence does Langfuse use?
Key: MIT except its ee folders; self-host by Docker Compose or Helm. File:
library/g12/ai-run-observability.md.

### QG29 [core]
Q: By what day must Wage Protection System salaries be due and what share on
time?
Key: Previous month's salaries are due on the first day of each Gregorian
month and at least 85 per cent of wages due must be paid on time. File:
library/g12/uae-hr-admin.md.

### QG30 [selection]
Q: A freelancer works only for the agency on its schedule. Employee or
freelancer?
Key: Treat as an employee-like relationship: continuous work under direction
suggests employment; freelancers fit bounded deliverables. Counsel confirms.
Why not freelancer: status follows reality, not the contract. File:
library/g12/uae-hr-admin.md.

### QG31 [core]
Q: Within how many working days is the month closed, and what is never done to
a closed month?
Key: Within 5 working days; nothing is posted to a closed month, corrections
go in the next month with a note. File: library/g12/month-end-close.md.

### QG32 [expert]
Q: What variance triggers a one-line reason at review?
Key: Any line off by more than 10 per cent and AED 5,000 against budget or
last month. File: library/g12/month-end-close.md.

### QG33 [expert]
Q: How is a supplier's changed bank detail handled?
Key: Only after a callback to a known number, approved by a second person; it
is the usual fraud route. File: library/g12/procure-to-pay.md.

