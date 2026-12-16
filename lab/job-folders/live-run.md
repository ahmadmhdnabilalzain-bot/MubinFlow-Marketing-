# Live run: job folders (LEDGER 4ki, 4kg)

Run on 16 Dec 2026 on the file host, in a scratch folder outside the
repository, by `packages/host-file/tests/live-job-folders.ts`:

```
node --import tsx packages/host-file/tests/live-job-folders.ts <scratch>
```

Scenario: a made-up business ("Dune Bakery") signs up through the real
sign-up flow (e-mail proof, terms, `complete`), its folder is strict.
A website job is opened with its service order and its order file
(version 1, LEDGER 4kh); a review step files a
blocking point, the maker answers, the reviewer closes it, the step
closes; a version, a review, a test run and a cost are filed; sign-off,
client approval and delivery are logged. A second job (social media)
is opened. The tree is written to disk, read back, and the host is
closed and opened again. No paid call: nothing here calls a provider.

What went wrong the first time, and the fix: after the host was
closed and opened again, the tree differed. The file journal sorts the
keys of every record, so a stored document read back with its keys in
another order. The tree writer now sorts keys on every host. The run
was repeated after the fix and passes in full.

## Folder tree (written to disk)

```
└── clients/
    └── C-0001/
        ├── jobs/
        │   ├── C-0001-J001-website/
        │   │   ├── media/
        │   │   ├── order-file/
        │   │   │   ├── v1/
        │   │   │   │   └── order-file.json
        │   │   │   ├── onboarding-pack.json
        │   │   │   └── order.json
        │   │   ├── reviews/
        │   │   │   └── onboarding-pack-00000000-0000-4000-8000-000000b0000a.json
        │   │   ├── steps/
        │   │   │   └── onboarding-pack/
        │   │   │       ├── v1/
        │   │   │       │   └── document.json
        │   │   │       └── record.json
        │   │   ├── tests/
        │   │   │   └── 00000000-0000-4000-8000-000000b0000b.json
        │   │   ├── costs.json
        │   │   ├── history.jsonl
        │   │   └── job.json
        │   └── C-0001-J002-social-media/
        │       ├── media/
        │       ├── order-file/
        │       ├── reviews/
        │       ├── tests/
        │       ├── costs.json
        │       ├── history.jsonl
        │       └── job.json
        └── profile.json
```

## History of C-0001-J001-website

```
 1  2026-12-16T09:00:04.000Z  opened           client:owner  Job opened: Website for Dune Bakery
 2  2026-12-16T09:00:08.000Z  order-file       agent:account-manager  Order file version 1
 3  2026-12-16T09:00:10.000Z  step-started     agent:quality-reviewer  quality-reviewer began review, round 1
 4  2026-12-16T09:00:11.000Z  point-raised     agent:quality-reviewer  P1: The access list names no owner for the domain.
 5  2026-12-16T09:00:12.000Z  point-answered   agent:client-onboarding  P1: Added the domain owner, the client owner, to the access list.
 6  2026-12-16T09:00:13.000Z  point-closed     agent:quality-reviewer  P1 closed (fixed)
 7  2026-12-16T09:00:15.000Z  step-closed      agent:quality-reviewer  Step closed: approved
 8  2026-12-16T09:00:16.000Z  version-saved    agent:client-onboarding  Version 1 of onboarding-pack
 9  2026-12-16T09:00:18.000Z  review-filed     agent:quality-reviewer  Review of version 1: approved
10  2026-12-16T09:00:20.000Z  test-run         agent:quality-reviewer  Test passed: Open the pack as the client owner
11  2026-12-16T09:00:21.000Z  cost             agent:client-onboarding  Cost of 250000 millionths of a US dollar (elevenlabs)
12  2026-12-16T09:00:22.000Z  sign-off         agent:account-manager  Signed off by the account manager
13  2026-12-16T09:00:23.000Z  client-approval  client:owner  Approved by the client owner
14  2026-12-16T09:00:24.000Z  delivered        agent:account-manager  Delivered to the client
```

## Expected and actual

| Check | Expected | Actual | Result |
|---|---|---|---|
| client number | `"C-0001"` | `"C-0001"` | pass |
| open website job | `true` | `true` | pass |
| website job number | `"C-0001-J001"` | `"C-0001-J001"` | pass |
| service order carries job and title | `true` | `true` | pass |
| task with no job is refused | `"invalid-record"` | `"invalid-record"` | pass |
| order file version 1 filed | `true` | `true` | pass |
| step started | `true` | `true` | pass |
| point raised | `true` | `true` | pass |
| step cannot close with a blocking point open | `"refused"` | `"refused"` | pass |
| point answered | `true` | `true` | pass |
| point closed | `true` | `true` | pass |
| step closed | `true` | `true` | pass |
| version saved | `true` | `true` | pass |
| review filed | `true` | `true` | pass |
| test run filed | `true` | `true` | pass |
| cost filed | `true` | `true` | pass |
| sign-off | `true` | `true` | pass |
| client-approval | `true` | `true` | pass |
| delivered | `true` | `true` | pass |
| open social media job | `true` | `true` | pass |
| second job number | `"C-0001-J002"` | `"C-0001-J002"` | pass |
| history lines on disk | `14` | `14` | pass |
| tree after closing and reopening the host | `true` | `true` | pass |
