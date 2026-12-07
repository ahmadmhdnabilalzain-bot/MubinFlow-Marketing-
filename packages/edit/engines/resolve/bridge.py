"""Runs beside DaVinci Resolve Studio and answers the finishing
engine's calls (src/resolve-api.ts) with Resolve's scripting calls.

Written from the scripting document (see docs/finishing-resolve.md).
One JSON object a line in, one out: {"id", "method", "params"} then
{"id", "ok", "result" | "error"}. Environment: RESOLVE_SCRIPT_API,
RESOLVE_SCRIPT_LIB and PYTHONPATH as the document gives them.
"""
import json
import os
import sys


def _connect():
    import DaVinciResolveScript as dvr  # noqa: E402
    r = dvr.scriptapp("Resolve")
    if r is None:
        raise RuntimeError("Resolve is not running, or its scripting "
                           "permission does not allow this script")
    return r


def _ok(v, what):
    if not v:
        raise RuntimeError(what + " returned false")
    return v


class Bridge:
    def __init__(self, resolve):
        self.r = resolve
        self.pm = resolve.GetProjectManager()
        self.project = None
        self.tl = None

    def hello(self, p):
        name = self.r.GetProductName()
        # the document lists no call for GPU information
        return {"product": name, "version": self.r.GetVersionString(),
                "studio": "Studio" in name, "gpus": []}

    def project_(self, p):
        self.project = _ok(self.pm.CreateProject(p["name"]),
                           "CreateProject (name in use?)")
        # no setting names for size are in the document: the size
        # comes in with the timeline and the render settings
        _ok(self.project.SetSetting("timelineFrameRate", str(p["fps"])),
            "SetSetting timelineFrameRate")
        return {"id": self.project.GetUniqueId()}

    def media(self, p):
        have = [f for f in p["files"] if os.path.exists(f)]
        got = self.r.GetMediaStorage().AddItemListToMediaPool(have)
        return {"imported": [c.GetName() for c in got or []],
                "missing": [f for f in p["files"] if f not in have]}

    def timeline(self, p):
        pool = self.project.GetMediaPool()
        self.tl = _ok(pool.ImportTimelineFromFile(p["file"], {
            "timelineName": p["name"], "importSourceClips": True}),
            "ImportTimelineFromFile")
        self.project.SetCurrentTimeline(self.tl)
        return {"name": self.tl.GetName(),
                "clips": len(self.tl.GetItemListInTrack("video", 1))}

    def _items(self, n):
        items = self.tl.GetItemListInTrack("video", 1)
        return items if n == 0 else [items[n - 1]]

    def cdl(self, p):
        c = p["cdl"]
        t = lambda v: " ".join(repr(float(x)) for x in v)  # noqa: E731
        m = {"NodeIndex": str(p["node"]), "Slope": t(c["slope"]),
             "Offset": t(c["offset"]), "Power": t(c["power"]),
             "Saturation": repr(float(c["saturation"]))}
        return bool(self._items(p["clip"])[0].SetCDL(m))

    def lut(self, p):
        self.project.RefreshLUTList()
        return all(i.GetNodeGraph().SetLUT(p["node"], p["path"])
                   for i in self._items(p["clip"]))

    def savedGrade(self, p):
        return all(i.GetNodeGraph().ApplyGradeFromDRX(p["file"], 0)
                   for i in self._items(p["clip"]))

    def sound(self, p):
        for i in range(1, self.tl.GetTrackCount("audio") + 1):
            self.tl.SetTrackEnable("audio", i, False)
        _ok(self.tl.AddTrack("audio", "stereo"), "AddTrack")
        self.r.OpenPage("fairlight")
        return bool(self.project.InsertAudioToCurrentTrackAtPlayhead(
            p["file"], 0, p["samples"]))

    def render(self, p):
        fmts = self.project.GetRenderFormats()
        fmt = next((k for k, v in fmts.items() if v == p["format"]
                    or k.lower() == p["format"].lower()), None)
        codecs = self.project.GetRenderCodecs(fmt) if fmt else {}
        cod = next((v for k, v in codecs.items()
                    if p["codec"].lower() in (k.lower(), v.lower())),
                   None)
        if not fmt or not cod:
            raise RuntimeError("no render format/codec %s/%s here"
                               % (p["format"], p["codec"]))
        _ok(self.project.SetCurrentRenderFormatAndCodec(fmt, cod),
            "SetCurrentRenderFormatAndCodec")
        s = {"SelectAllFrames": True, "TargetDir": p["targetDir"],
             "CustomName": p["name"], "FormatWidth": p["width"],
             "FormatHeight": p["height"], "FrameRate": p["fps"],
             "ExportVideo": True, "ExportAudio": True}
        s.update(p["settings"])
        if p.get("quality"):
            s["VideoQuality"] = p["quality"]
        if p.get("audioCodec"):
            s["AudioCodec"] = p["audioCodec"]
        _ok(self.project.SetRenderSettings(s), "SetRenderSettings")
        return {"job": _ok(self.project.AddRenderJob(), "AddRenderJob")}

    def start(self, p):
        return bool(self.project.StartRendering(p["jobs"], False))

    def status(self, p):
        # the document names no keys of the answer, so any key that
        # holds "status" or "percent" is read, and the raw answer is
        # returned too; a word it does not know is "rendering"
        raw = self.project.GetRenderJobStatus(p["job"]) or {}
        low = {str(k).lower(): v for k, v in raw.items()}
        word = next((str(v).lower() for k, v in low.items()
                     if "status" in k), "")
        pct = next((float(v) for k, v in low.items()
                    if "percent" in k), 0.0)
        state = "rendering"
        for key, st in (("complet", "complete"), ("fail", "failed"),
                        ("cancel", "cancelled"), ("queue", "queued"),
                        ("ready", "queued")):
            if key in word:
                state = st
        return {"state": state, "percent": pct, "raw": raw}

    def stop(self, p):
        self.project.StopRendering()
        return True

    def close(self, p):
        if self.project:
            self.pm.SaveProject()
            self.pm.CloseProject(self.project)
        return None


def main():
    b = Bridge(_connect())
    for line in sys.stdin:
        req = json.loads(line)
        m = req["method"]
        try:
            fn = getattr(b, "project_" if m == "project" else m)
            out = {"id": req["id"], "ok": True,
                   "result": fn(req.get("params", {}))}
        except Exception as e:  # reported to the engine, never hidden
            out = {"id": req["id"], "ok": False, "error": str(e)}
        sys.stdout.write(json.dumps(out) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
