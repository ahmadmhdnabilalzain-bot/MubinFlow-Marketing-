#!/bin/sh
# Starts the pre-installed Chromium with software WebGPU on, so the
# judge can measure the WebGPU rung. Later switches win over the ones
# the judge passes first.
# ANGLE draws with SwiftShader directly: its Vulkan backend needs window
# extensions some systems lack, and then the browser drops the device.
exec "${MARKETING_SITE_CHROMIUM:-/opt/pw-browsers/chromium}" "$@" \
  --enable-unsafe-webgpu --enable-features=Vulkan \
  --use-vulkan=swiftshader --use-angle=swiftshader \
  --enable-unsafe-swiftshader --ignore-gpu-blocklist
