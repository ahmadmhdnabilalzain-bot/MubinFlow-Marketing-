#!/bin/bash
mkdir -p /srv/pub/$TOKEN /srv/sites /root/w
LOG=/srv/pub/$TOKEN/log.txt
exec > >(tee -a $LOG) 2>&1
echo "start $(date -u +%T)"
cd /root/w
python3 --version || (apt-get update -qq && apt-get install -y -qq python3)
nohup python3 /root/server.py > /dev/null 2>&1 &
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq curl git ca-certificates xz-utils gnupg >/dev/null
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - >/dev/null 2>&1
apt-get install -y -qq nodejs >/dev/null
echo "node $(node -v) $(date -u +%T)"
nvidia-smi --query-gpu=name,driver_version --format=csv,noheader > /srv/pub/$TOKEN/nvidia-smi.txt 2>&1
git clone -q --filter=blob:none --no-checkout https://github.com/ahmadmhdnabilalzain-bot/MubinFlow-Marketing-.git /srv/repo
cd /srv/repo && git checkout -q claude/w-web-fix-site && git rev-parse --short HEAD > /srv/pub/$TOKEN/head.txt
mkdir -p /srv/b && git archive 3c2b357a9 lab/cap/web-orders | tar -x -C /srv/b
for n in fx hero ktx2 media stage ui; do
  mkdir -p /srv/sites/before /srv/sites/new /srv/sites/old
  cp -r /srv/b/lab/cap/web-orders/$n/order/build /srv/sites/before/$n
  cp -r /srv/repo/lab/cap/web-orders/$n/order/build /srv/sites/new/$n
  cp -r /srv/repo/lab/cap/web-orders/$n/order/build /srv/sites/old/$n
done
echo "sites ready $(date -u +%T)"
cd /root/w && npm init -y >/dev/null && npm i --silent playwright lighthouse chrome-launcher >/dev/null 2>&1
npx playwright install --with-deps chromium >/dev/null 2>&1
echo "chromium ready $(date -u +%T)"
export CHROME_PATH=$(node -e "import('playwright').then(m=>console.log(m.chromium.executablePath()))")
cp /root/probe.mjs /root/lh.mjs /root/variants.mjs /root/w/
node probe.mjs /srv/pub/$TOKEN/gpu.json
echo "gpu ok: $(cat /srv/gpuok) $(date -u +%T)"
node variants.mjs
OUT=/srv/pub/$TOKEN/lh.jsonl
if [ "$(cat /srv/gpuok)" = "yes" ]; then
  for v in new old before; do node lh.mjs $v /srv/sites/$v $OUT; echo "done $v $(date -u +%T)"; done
fi
echo finished > /srv/pub/$TOKEN/done.txt
# the container ends when this script ends, and RunPod then restarts it
# from the top (a loop of 502s): stay up until the pod is terminated
tail -f /dev/null
