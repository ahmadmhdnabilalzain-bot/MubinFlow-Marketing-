#!/bin/sh
# Start the production host: apply the migrations (safe to repeat), then
# the app, which runs the web app as its child and the clock's runner.
# MARKETING_HOST_CONFIG names the configuration file (absolute path: the
# commands run in the package's folder).
# Node is run directly: a package manager in between ends on SIGTERM
# without waiting, and a running step would be cut off.
set -e
cd "$(dirname "$0")/.."
# Every chat turn is metered in the jobs folder: without one all of them
# are refused. It defaults to a folder the image keeps on a disk.
: "${MF_JOBS_ROOT:=/var/lib/marketing/jobs}"
export MF_JOBS_ROOT
case "$MF_JOBS_ROOT" in
  /*) ;;
  *) echo "MF_JOBS_ROOT: $MF_JOBS_ROOT is not an absolute path. Not" \
       "started." >&2
     exit 1 ;;
esac
if ! mkdir -p "$MF_JOBS_ROOT" || [ ! -w "$MF_JOBS_ROOT" ]; then
  echo "MF_JOBS_ROOT: $MF_JOBS_ROOT cannot be written. Not started:" \
    "mount a disk there, or set it to a folder on the data disk." >&2
  exit 1
fi
node --import tsx src/cli.ts migrate
exec node --import tsx src/cli.ts app
