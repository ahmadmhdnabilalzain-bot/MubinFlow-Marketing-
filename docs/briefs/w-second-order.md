# w-second-order: a client's second order (work to do)

Status: not built. It belongs to the fourth merge, first on its list.

## A folder per order

The host keeps one order file a client (`<client>/order.json`,
`packages/host-prod/src/website-open.ts`). A second website order is
now held with one row to the account manager and is not started. It
needs a folder of its own to run.

## Steps and views per order

The walk reads one view per client and period, so a document that
stands for one order stands for all. Run on 26 December: with no
research dossier the walk has `research-dossier` "start v1"; with order
1's dossier signed off it has no start step for it, so order 2 gets
none. Step ids carry no order either; changing ids alone mends nothing.

## The contract

No artifact is marked as the client's or an order's: lifecycle rows
carry only a cadence. In a strict folder every new task and document
names a job. The split below is a proposal to start from.

For the client, made once: client-brief, access-checklist,
onboarding-pack, assessment-*, agency-recommendation, win-plan,
brand-guidelines, arabic-brand-sheet, research-dossier,
marketing-strategy, measurement-plan, roadmap-90d, content-pillars,
and the monthly, quarterly and weekly reports.

For each order: website-*, concept and card previews, council-record,
qa-report, logo-*, business-kit, and every per-campaign artifact.

Tasks are made by the walk (`orchestrator-run.ts`), which knows no
order: a task takes a number only from the documents it is built from.

## To run: a second order of one client

One test for each, through its real road. None has been run.

- social: a second month bought while the first is delivered
- logo: a second logo order
- search: a second search order
- ads: a second ads order
