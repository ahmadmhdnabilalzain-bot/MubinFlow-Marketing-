#!/bin/sh
# One command: fetch the owner's rival captures, render our files from
# the live runs, build the (untracked) side-by-sides and their sha256.
# Run from the repository root with the live runs already written to
# /tmp/live-business2 and the guide renders in /tmp/ev3 (see live-run.txt).
set -e
mkdir -p /tmp/oc
git fetch -q origin claude/owner-captures
git archive origin/claude/owner-captures lab/owner-captures | tar -x -C /tmp/oc
# other rival pages: node --import tsx tools/capture.mjs <url> --out <dir>
python3 lab/claude/w-kit-visual/compose.py
