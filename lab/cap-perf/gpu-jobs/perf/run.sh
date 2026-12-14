#!/usr/bin/env bash
# Real-GPU frame times: before vs after, scripted scroll. Relative paths.
set -euo pipefail
cd "$(dirname "$0")/../.."
npm ci
npx vite build
node tools/serve.mjs dist 4712 &
SRV=$!
trap 'kill $SRV' EXIT
sleep 2
GPU_ARGS="--use-gl=angle --use-angle=vulkan --enable-gpu \
  --ignore-gpu-blocklist" \
  node tools/gpu-frames.mjs "$(dirname "$0")/out"
mkdir -p out && cp "$(dirname "$0")/out/frames.json" out/
