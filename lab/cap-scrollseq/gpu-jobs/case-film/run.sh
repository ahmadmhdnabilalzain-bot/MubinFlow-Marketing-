#!/bin/sh
# Self-contained job: renders both sets with Cycles on the GPU.
set -e
cd "$(dirname "$0")"
mkdir -p out
"$BLENDER" -b -P film.py -- desk
"$BLENDER" -b -P film.py -- phone
