"""Fetch 1k glTF models from the Poly Haven public API (CC0).
python3 tools/fetch-models.py id [id...]  ->  public/models/<id>/"""
import json, os, sys, urllib.request

API = "https://api.polyhaven.com/files/"


def open_url(url):
    req = urllib.request.Request(url, headers={"User-Agent": "curl/8"})
    return urllib.request.urlopen(req)


def get(url, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open_url(url) as r, open(dest, "wb") as f:
        f.write(r.read())
    return os.path.getsize(dest)


for mid in sys.argv[1:]:
    g = json.load(open_url(API + mid))["gltf"]["1k"]["gltf"]
    base = f"public/models/{mid}/"
    get(g["url"], base + f"{mid}_1k.gltf")
    for rel, f in g["include"].items():
        n = get(f["url"], base + rel)
        print(mid, rel, n)
