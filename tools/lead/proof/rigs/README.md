# Proof rigs

Three rigs that drive whole orders through the real code with stand-ins
for the model seats and the paid seller. No paid call and no model call
is made. Every client in them is invented.

## Before a run

Give each script a throwaway checkout of the commit to prove, with its
dependencies installed and no tracked change. The script copies its
files in, patches what it needs, runs, and restores the tree. Never
give it a tree you are working in. It prints the folder its results are
in. `ffmpeg` and `python3` are needed.

## media.sh

`bash tools/lead/proof/media.sh <tree> <seed>`

One social order through the real media doors. Four cases a seed:
straight; cut five times at random writes; cut at the first status look;
cut at the first send. Run seeds 1, 2 and 3: 12 cases, about 7 minutes
a seed. Read in each report: `sends` equal to the straight count,
`over1 0`, every piece approved, `open rows: 0`. The cut at a send keeps
one row, for the answer that was lost.

A case held on lost paid pictures gets one go-on on its one row. It
passes only if that finishes every piece, the sends are the straight
count plus what the seller's own log shows was bought and never filed,
and the row says "lost" only of sends that log has.

`KILL_SEAT=<part of a place>` ends the run twice inside that seat call;
`FAIL=shot` or `FAIL=voice` makes the seller refuse that send.

## social.sh

`bash tools/lead/proof/social.sh <tree>`

Forty days of one social order through every step of the runner. Cases
clean, writer, judge, picture, down (seller out of reach), lost (one
answer lost), each with nobody answering, the team page and a go-on: 18
runs. The part is silent on days 1 to 4. `CASES`, `CLOSES` and `DAYS`
narrow a run. Each run prints `END case= close= delivered=<day or 0>`;
its `.txt` file lists each day and every client notice.

## website.sh

`bash tools/lead/proof/website.sh <tree>`

Forty days of one website order, from the tree's own launch walk. Cases
none, judge, maker, builder, each with nobody answering, a go-on and the
team page: 12 runs. `CASES` and `CLOSES` narrow a run. The output reads
as above.

## Limits

The seats are stand-ins, so no run says anything about the quality of
the work. In website.sh a silent maker is the maker's own call, not the
paid door.
