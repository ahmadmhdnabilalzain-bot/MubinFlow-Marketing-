# experiment-stats

Maths for reading A/B tests: frequentist and Bayesian readouts for
conversion and revenue, a sample ratio mismatch check, sequential
testing that is safe to peek at, CUPED variance reduction and a
sample-size planner. Pure TypeScript, no network, no money, no live
account. Only `zod` is a dependency (MIT).

Method comes from GrowthBook's `gbstats` (MIT; nothing taken from its
enterprise folders) and Spotify `confidence` (Apache-2.0). All code
here is written fresh; nothing is copied, so no NOTICE file is needed.

| Need | Function |
| --- | --- |
| Is the split what we planned? | `sampleRatioMismatch` |
| Result of a finished test | `readout`, `welch`, `bayesConversion` |
| Look early without false wins | `sequentialLooks` |
| Shorter test using pre-period data | `cuped` |
| How many visitors, how many days | `sampleSizeProportion`, `daysNeeded` |

Always run the split check first. If it fails, do not read the result.
A significant result says the data are unlikely under no effect; it does
not say the effect is large or that it will last.
