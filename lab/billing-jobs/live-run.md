# Live run: an order opens its job; a website purchase counts

Run on 2026-12-16 (LEDGER 4kg). The real sign-up flow and the real
billing path, on the file host in a scratch folder, with the test
payments port. Two made-up clients. Script: `live-run.ts` beside this
file. Command, from `packages/host-file`:

`node --import tsx ../../lab/billing-jobs/live-run.ts <scratch>`

Note: billing has three order routes (website, logo, profile) and no
"organic social" order, so the second client buys a logo: the case of a
client who bought a service that is not the website.
## Client one buys a website

estimate: job `C-0001-J001`, title `Website`, state `estimated`
payment: ok=true already=false; repeated: ok=true already=true; effects on the payments port: 1
order: state `paid`, jobNumber `C-0001-J001`
jobs held: C-0001-J001
scope in: always, website
website artifacts: assessment-website, landing-page-build, qa-report, website-brief, website-concept, website-copy, website-visuals, website-build, website-launch

## Client two buys a logo only (no website)

order job `C-0002-J001`
scope in: always

## Folder tree of dune-bakery-6528b2

```
└── clients/
    └── C-0001/
        ├── jobs/
        │   └── C-0001-J001-website/
        │       ├── media/
        │       ├── order-file/
        │       │   ├── v1/
        │       │   │   └── order-file.json
        │       │   └── order.json
        │       ├── reviews/
        │       ├── tests/
        │       ├── costs.json
        │       ├── history.jsonl
        │       └── job.json
        └── profile.json
```

## Folder tree of palm-cafe-0bfb19

```
└── clients/
    └── C-0002/
        ├── jobs/
        │   └── C-0002-J001-logo/
        │       ├── media/
        │       ├── order-file/
        │       │   └── order.json
        │       ├── reviews/
        │       ├── tests/
        │       ├── costs.json
        │       ├── history.jsonl
        │       └── job.json
        └── profile.json
```

## Expected and actual

| Check | Expected | Actual | Result |
|---|---|---|---|
| client numbers | `["C-0001","C-0002"]` | `["C-0001","C-0002"]` | pass |
| website estimate job | `"C-0001-J001"` | `"C-0001-J001"` | pass |
| website not in scope before payment | `false` | `false` | pass |
| one payment effect | `1` | `1` | pass |
| order carries the job | `"C-0001-J001"` | `"C-0001-J001"` | pass |
| one job after two pay calls | `1` | `1` | pass |
| order file v1 filed | `true` | `true` | pass |
| website in scope after payment | `true` | `true` | pass |
| second client own job | `"C-0002-J001"` | `"C-0002-J001"` | pass |
| website not in scope for logo buyer | `false` | `false` | pass |
