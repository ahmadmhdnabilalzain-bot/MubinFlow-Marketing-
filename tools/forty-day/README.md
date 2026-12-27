`bash tools/forty-day/rig.sh <checkout> <tag>` (clean checkout with its
node_modules; ffmpeg; log in `/tmp/forty-day/<tag>/run.log`). Switches as
env: `MONTH=1`, `SILENTAFTER=1`, `HELD=1`, `FILMDAY=10`, `FILMNO=1`,
`CHANGEP2=1`. Right table: with `MONTH=1` alone, three `posted` lines and
three `approved` DAY rows, `LONG delivered=1`; with `SILENTAFTER=1` too, only the
first post goes out and each missed date has one `video-late` line.
