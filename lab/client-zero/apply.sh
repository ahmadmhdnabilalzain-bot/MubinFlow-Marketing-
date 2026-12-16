#!/bin/sh
# Applies an ops file to the job store; restores the store if it fails.
cd "$(dirname "$0")/../.." || exit 1
rm -rf /home/user/cz-host.bak && cp -r /home/user/cz-host /home/user/cz-host.bak
cp lab/client-zero/state.json /tmp/cz-state.bak
if node --import tsx lab/client-zero/job.ts "$1" > /tmp/cz-apply.log 2>&1; then
  grep -v '^[│├└ ]' /tmp/cz-apply.log | tail -5
else
  grep -v '^[│├└ ]' /tmp/cz-apply.log | tail -8
  rm -rf /home/user/cz-host && mv /home/user/cz-host.bak /home/user/cz-host
  echo "RESTORED the store"; exit 1
fi
