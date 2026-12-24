# Example: turnaround chart for Sahar Studio

Verified: 2026-12-14

An invented Sharjah studio measures hours from client message to
first reply on its package inbox. The agreed limit is 48 hours.
Twelve weekly medians from a quiet quarter form the baseline; seven
new weeks follow. Data file (`data.json`):

```json
{"baseline":[31,28,33,30,29,34,31,30,32,29,31,30],
"values":[30,31,29,33,41,30,31],"specUpper":48}
```

Apply by reading `scripts/spc-chart.mjs data.json` on 14 December 2026:

```
centre 30.67 UCL 37.68 LCL 23.65
signal at 4: beyond limit
Cpk 3.35
```

Reading it. The process is stable and far inside the 48 hour
promise (Cpk 3.35, well above 1.33) [S9404]. Week 5 (41 hours) is
beyond the upper limit: a special cause, even though it is under 48.
The operations manager checks the log for that week, finds that the
designated inbox owner was on leave and the cover rota had a gap, and
adds a cover line to the rota. The next three weeks stay inside.

What was not done: no cause hunt for weeks 2, 3, 6 and 7, which move
between 29 and 33 and are noise. No change to the 48 hour promise:
the chart shows room, but the promise is a sales decision.

Spec versus limits. The 48 hours is the client's line. The 37.68 and
23.65 are the process's own voice. A reply taking 41 hours is
"inside the contract and out of control": the right response is to
learn why, not to alarm the client.
