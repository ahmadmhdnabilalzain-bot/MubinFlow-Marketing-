# The six practical tests (LEDGER 4x)

Each test is made and judged before the media work is called ready.
When a test is run, its record goes in `runs/<id>-<YYYY-MM-DD>.md`
(for example `runs/A-2027-01-20.md`). The record names the fixture
client, the piece, the scorecard total and the reviewer, who did not
make the piece. `tools/lib/practical-tests.mjs` refuses a release
while any of the six has no dated run file. No run file is written
except by a run.
