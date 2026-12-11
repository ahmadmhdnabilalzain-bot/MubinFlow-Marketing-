#!/bin/sh
# Starts the pre-installed Chromium with software WebGPU on, so the
# judge can measure the WebGPU rung. Later switches win over the ones
# the judge passes first.
exec "${MARKETING_SITE_CHROMIUM:-/opt/pw-browsers/chromium}" "$@" \
  --enable-unsafe-webgpu --enable-features=Vulkan \
  --use-vulkan=swiftshader --use-angle=vulkan \
  --enable-unsafe-swiftshader --ignore-gpu-blocklist
