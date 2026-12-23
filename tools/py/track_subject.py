"""Follow one subject through a film with OpenCV (Apache-2.0).

usage: track_subject.py <film> [--box x y w h] [--auto]
  --box: the subject's box on the first frame, in shares (0 to 1) of
         the frame width and height.
  --auto: find the subject as the biggest mover in the first second.
Prints one JSON object: { fps, width, height, boxes } where each box is
[x, y, w, h] in pixels of the film, or null where the subject was lost,
or { error } in words. The tracker is OpenCV's TrackerMIL, run on a
copy of each frame scaled to at most 480 pixels wide.
"""
import json
import sys

import cv2

SIDE = 480


def fail(message):
    print(json.dumps({"error": message}))
    sys.exit(0)


def auto_box(frames):
    """The biggest mover: the box of the largest change between two
    neighbouring frames of the first second."""
    grey = [cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY),
                             (7, 7), 0) for f in frames]
    best, area = None, 0
    for a, b in zip(grey, grey[1:]):
        d = cv2.threshold(cv2.absdiff(a, b), 18, 255,
                          cv2.THRESH_BINARY)[1]
        d = cv2.dilate(d, None, iterations=3)
        cs = cv2.findContours(d, cv2.RETR_EXTERNAL,
                              cv2.CHAIN_APPROX_SIMPLE)[0]
        if not cs:
            continue
        c = max(cs, key=cv2.contourArea)
        if cv2.contourArea(c) > area:
            best, area = cv2.boundingRect(c), cv2.contourArea(c)
    if best is None:
        return None
    share = best[2] * best[3] / float(grey[0].shape[0] * grey[0].shape[1])
    return best if 0.002 <= share <= 0.6 else None


def main(argv):
    if not argv:
        fail("no film given")
    film, rest = argv[0], argv[1:]
    cap = cv2.VideoCapture(film)
    if not cap.isOpened():
        fail("the film could not be opened")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    k = min(1.0, SIDE / float(W))
    small = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        small.append(cv2.resize(f, None, fx=k, fy=k))
    if len(small) < 2:
        fail("the film has fewer than two frames")
    sw, sh = small[0].shape[1], small[0].shape[0]
    if "--box" in rest:
        v = [float(x) for x in rest[rest.index("--box") + 1:][:4]]
        box = (v[0] * sw, v[1] * sh, v[2] * sw, v[3] * sh)
    else:
        box = auto_box(small[:int(fps)+1])
        if box is None:
            fail("no moving subject was found in the first second; "
                 "name the subject's box on the first frame")
    tr = cv2.TrackerMIL_create()
    tr.init(small[0], tuple(int(round(c)) for c in box))
    boxes = [[box[0] / k, box[1] / k, box[2] / k, box[3] / k]]
    for f in small[1:]:
        ok, b = tr.update(f)
        boxes.append([b[0] / k, b[1] / k, b[2] / k, b[3] / k]
                     if ok else None)
    print(json.dumps({"fps": fps, "width": W, "height": H,
                      "boxes": boxes}))


main(sys.argv[1:])
