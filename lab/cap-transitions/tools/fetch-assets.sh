#!/usr/bin/env bash
# Fetches the CC0 Poly Haven models used by the world (1k glTF, with
# their textures) into public/models/<id>/. Usage: tools/fetch-assets.sh
set -euo pipefail
cd "$(dirname "$0")/.."
for id in Camera_01 brass_diya_lantern vintage_radio_transceiver; do
  out="public/models/$id"; mkdir -p "$out"
  curl -s "https://api.polyhaven.com/files/$id" -o "$out/files.json"
  python3 - "$id" <<'PY'
import json, os, subprocess, sys
id = sys.argv[1]; out = f"public/models/{id}"
g = json.load(open(f"{out}/files.json"))["gltf"]["1k"]["gltf"]
def get(url, rel):
    path = os.path.join(out, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(["curl", "-s", "-o", path, url], check=True)
get(g["url"], f"{id}.gltf")
for rel, f in g.get("include", {}).items(): get(f["url"], rel)
PY
  rm "$out/files.json"
done
