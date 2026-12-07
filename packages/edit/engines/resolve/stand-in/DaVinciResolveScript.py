"""A stand-in for Resolve's scripting module, for tests only: it has
the documented method names and answers plainly, so the bridge can be
run and its transcript recorded. It is not Resolve and proves nothing
about Resolve (that is the live proof, MARKETING_RESOLVE_LIVE=1)."""


class _Any:
    """Answers any method named in the document with a plain value."""
    def __init__(self, name="x", **kw):
        self._n, self._kw = name, kw

    def __getattr__(self, m):
        if m in self._kw:
            return lambda *a, **k: self._kw[m]
        return lambda *a, **k: True


class _Item(_Any):
    def GetNodeGraph(self, *a):
        return _Any()


class _Timeline(_Any):
    def GetItemListInTrack(self, kind, i):
        return [_Item() for _ in range(3)] if kind == "video" else []

    def GetTrackCount(self, kind):
        return 1

    def GetName(self):
        return "film"


class _Pool(_Any):
    def ImportTimelineFromFile(self, f, o):
        return _Timeline()


class _Project(_Any):
    def GetMediaPool(self):
        return _Pool()

    def GetUniqueId(self):
        return "p1"

    def GetRenderFormats(self):
        return {"MP4": "mp4"}

    def GetRenderCodecs(self, f):
        return {"H.264": "H264"}

    def AddRenderJob(self):
        return "job-1"

    def GetRenderJobStatus(self, j):
        return {"JobStatus": "Complete", "CompletionPercentage": 100}

    def IsRenderingInProgress(self):
        return False


class _PM(_Any):
    def CreateProject(self, n):
        return _Project()


class _Storage(_Any):
    def AddItemListToMediaPool(self, files):
        return [_Any(name=f, GetName=f) for f in files]


class _Resolve(_Any):
    def GetProjectManager(self):
        return _PM()

    def GetMediaStorage(self):
        return _Storage()

    def GetProductName(self):
        return "DaVinci Resolve Studio"

    def GetVersionString(self):
        return "stand-in"


def scriptapp(name):
    return _Resolve()
