#!/usr/bin/env bash
# One-time install of Blender and the Z-Image-Turbo weights on the
# network volume. Idempotent: each step is skipped when its output is
# present. Python, torch and diffusers come from the worker image.
set -euo pipefail

ROOT="${STUDIO_ROOT:-/runpod-volume}"
BLENDER_VER="5.3.1"
BLENDER_SHA="32949925325bb85ee4273ea4c05841aa7abad81c5549c1543409f6824bc182fe"
BLENDER_URL="https://download.blender.org/release/Blender5.3"
BLENDER_TAR="blender-${BLENDER_VER}-linux-x64.tar.xz"
BLENDER_DIR="$ROOT/blender-${BLENDER_VER}-linux-x64"
export HF_HOME="$ROOT/hf"
MODEL="Tongyi-MAI/Z-Image-Turbo"
REVISION="f332072aa78be7aecdf3ee76d5c247082da564a6"

# volumes set up before the marker named a revision hold this one
FIRST_REVISION="f332072aa78be7aecdf3ee76d5c247082da564a6"
MARK="$HF_HOME/.zimage-ok-$REVISION"

log() { echo "[setup $(date +%H:%M:%S)] $*"; }

make_dirs() {
  local i
  for i in 1 2 3 4 5 6 7 8 9 10; do
    if mkdir -p "$ROOT/tmp" "$HF_HOME"; then return 0; fi
    log "mkdir $ROOT failed, retry $i"
    sleep 3
  done
  log "cannot create folders in $ROOT"; exit 1
}

install_blender() {
  if [ -x "$BLENDER_DIR/blender" ]; then
    log "Blender $BLENDER_VER present"; return 0
  fi
  log "downloading Blender $BLENDER_VER"
  cd "$ROOT/tmp"
  curl -fL --retry 4 -o "$BLENDER_TAR" "$BLENDER_URL/$BLENDER_TAR"
  echo "$BLENDER_SHA  $BLENDER_TAR" | sha256sum -c -
  tar -xJf "$BLENDER_TAR" -C "$ROOT"
  rm -f "$BLENDER_TAR"
}

fetch_weights() {
  if [ -f "$MARK" ] || { [ "$REVISION" = "$FIRST_REVISION" ] \
      && [ -f "$HF_HOME/.zimage-ok" ]; }; then
    log "Z-Image-Turbo weights present"; return 0
  fi
  log "downloading $MODEL (about 33 GB)"
  python3 - <<PY
from huggingface_hub import snapshot_download
snapshot_download("$MODEL", revision="$REVISION", cache_dir="$HF_HOME",
    allow_patterns=[
    "*.json", "*.txt", "*.safetensors"])
PY
  touch "$MARK"
}

main() {
  make_dirs
  install_blender
  fetch_weights
  ln -sfn "$BLENDER_DIR" "$ROOT/blender"
  echo "$REVISION $(date -u +%FT%TZ)" > "$ROOT/READY"
  log "READY"
}

main "$@"
