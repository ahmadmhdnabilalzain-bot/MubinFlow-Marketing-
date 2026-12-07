# Measuring what the agents' work costs

Real models, the made-up sample client only, no media, platform or
payment provider. Needs a model allowance for the product's agents.

Order (each prints JSON on stdout and progress on stderr):

1. `pnpm --filter @payroll/marketing-pilot exec tsx scripts/account.ts
   <folder A>`: the study, strategy, calendar, creative direction,
   weekly note and monthly report, with reviews and sign-offs.
2. `... scripts/given.ts <folder G>`: the dossier, pillars and brand
   guidelines of one coherent sample client (a clinic).
3. For each kind (`image carousel story film15g film30g film15f
   film30f`), two pieces:
   `... scripts/measure.ts <kind> 2 <folder> <folder G>`.
   The base folder is copied; the pieces are made for that client.

A kind's cost is the mean of its pieces' run entries; the JSON gives
runs, the cost by slot key, by document and by task state. A refused
or returned run counts. Then fill `org/costs/` with the counts,
lowest and highest and build the table.

Known from the first attempts: the sample documents of the contract
describe four different businesses, so planted pieces are refused by
the agents; use step 2.
