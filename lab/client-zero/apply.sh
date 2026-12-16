#!/bin/sh
# Applies an ops file to the job store; restores the store if it fails.
# CZ_HOST, CZ_STATE, CZ_TREE choose another store (default: the first).
cd "$(dirname "$0")/../.." || exit 1
H="${CZ_HOST:-/home/user/cz-host}"
rm -rf "${H:?}.bak" && cp -r "$H" "$H.bak"
if node --import tsx lab/client-zero/job.ts "$1" > /tmp/cz-apply.log 2>&1; then
  grep -v '^[│├└ ]' /tmp/cz-apply.log | tail -5
else
  grep -v '^[│├└ ]' /tmp/cz-apply.log | tail -8
  rm -rf "${H:?}" && mv "$H.bak" "$H"
  echo "RESTORED the store"; exit 1
fi
