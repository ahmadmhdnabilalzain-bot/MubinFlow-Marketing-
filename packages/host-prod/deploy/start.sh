#!/bin/sh
# Start the production host: apply the migrations (safe to repeat), then
# the app, which runs the web app as its child and the clock's runner.
# MARKETING_HOST_CONFIG names the configuration file (absolute path: the
# commands run in the package's folder).
# Node is run directly: a package manager in between ends on SIGTERM
# without waiting, and a running step would be cut off.
set -e
cd "$(dirname "$0")/.."
# Folders on a disk that is kept. Every chat turn is metered in the jobs
# folder; the zips and the built sites are written by one program and read
# by the other, and they start in different folders.
: "${MF_JOBS_ROOT:=/var/lib/marketing/jobs}"
: "${MARKETING_ZIPS_DIR:=/var/lib/marketing/zips}"
: "${MARKETING_BUILDS_DIR:=/var/lib/marketing/builds}"
export MF_JOBS_ROOT MARKETING_ZIPS_DIR MARKETING_BUILDS_DIR
for name in MF_JOBS_ROOT MARKETING_ZIPS_DIR MARKETING_BUILDS_DIR; do
  eval "dir=\$$name"
  case "$dir" in
    /*) ;;
    *) echo "$name: $dir is not an absolute path. Not started." >&2
       exit 1 ;;
  esac
  if ! mkdir -p "$dir" || [ ! -w "$dir" ]; then
    echo "$name: $dir cannot be written. Not started: mount a disk" \
      "there, or set it to a folder on the data disk." >&2
    exit 1
  fi
done
node --import tsx src/cli.ts migrate
exec node --import tsx src/cli.ts app
