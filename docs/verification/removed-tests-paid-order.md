# Tests removed or changed with the move to the paid order

The paid order is the one source of what is paid. No screen or setting
makes a standing release, and no approved plan record is read.

| Test | What happened |
|---|---|
| engine standing-plan.test (all) | gone with marketingStandingFromPlan |
| | and marketingOnSwitch |
| round2-more §7, round3-more §8 | same functions, gone |
| pay-and-revisions: charge paid, pending, failed | paid order or none |
| pay-and-revisions: package on the plan | package of the paid order |
| study-to-payment: failed charge of the plan | no plan charge exists |
| switches: review off issues a record, on ends it | no record is made |
| switches, audit-consent: replies issue the reply rules | none made |
| proof-m2b: review off publishes under the record | no record: a post |
| | waits for the client or the 48 hours of silence |
| proof-m2b: planInForce | the call is gone |
| queue-round3 §9: facts-missing on review | the switch needs no plan |
