# Framework: scripted editing with MoviePy and MLT (melt)

Verified: 2026-12-14

## When to use

Use it when a cut is a rule applied many times: the same lower third on
40 clips, a set of cut-downs from one master, a fixed intro and outro
around a body. One-off creative cuts belong in an editor. Run here (14
Dec 2026): MoviePy 2.1.2 and melt 7.22.0 (MLT), FFmpeg 6.1.1 behind both.

## MoviePy (Python)

MoviePy v2 changed its API from v1: `subclipped` replaces `subclip` and
effects go through `with_effects([...])` [S7605]. A v1 recipe from the
web will fail on v2; check the version first.

```python
from moviepy import VideoFileClip, concatenate_videoclips, vfx
c = VideoFileClip("src.mp4")
out = concatenate_videoclips([
    c.subclipped(0, 1),
    c.subclipped(2, 3).with_effects([vfx.FadeIn(0.5)])])
out.write_videofile("mp.mp4", fps=25, audio_codec="aac")
```

Run here: a 4 s source cut into 1 s and 1 s gave `duration` 2 and 50
frames at 25 fps. Without `audio_codec` the audio of the MP4 came out as
MP3, not AAC (measured with ffprobe); name the codec you deliver.
Rule: every script ends with a probe of the output against the spec
([check-probe-spec](../../../ffmpeg/scripts/check-probe-spec.mjs)).
Starting point: MoviePy for logic (a list, a loop, a rule); FFmpeg for
the render of a known filter graph.
When to depart: more than a few dozen clips or a long film; MoviePy
decodes in Python and is slow, so write the list and render with FFmpeg
([joining](../../../ffmpeg/joining-concat.md)).
Trap: leaving the default codecs; the file plays but fails a spec.

## MLT and melt (command line)

MLT is the engine under Kdenlive and Shotcut; melt is its command line
[S7606][S7607]. In and out points are frames and the out point is
inclusive.

```sh
melt src.mp4 in=25 out=74 -consumer avformat:o.mp4 \
  vcodec=libx264 acodec=aac
melt a.mp4 in=0 out=24 a.mp4 in=50 out=74 -mix 10 -mixer luma \
  -consumer xml:two.mlt
```

Run here: `in=25 out=74` gave a file of 2.005 s (50 frames plus audio
padding) with a pts warning from the encoder. Two 25-frame clips with
`-mix 10 -mixer luma` rendered 40 frames (25 + 25 - 10). The `xml:`
consumer wrote a 6 KB MLT file with two producers and a transition
(`out="9"`); that file opens in `melt` again, so a project can be built
by a program and reviewed by a person.
Rule: write the MLT XML, review it, then render it; the XML is the
record of the edit.
Trap: reading `out=74` as exclusive; it is inclusive, so a 50-frame clip
is `in=25 out=74`.
Not run: opening the XML in the Kdenlive or Shotcut window; the editors
were not installed here (see [open editors](open-desktop-editors.md)).

## Choosing

- MoviePy: fits Python-based batch logic, titles from data, simple
  joins; does not fit long films (speed) or colour-managed work.
- melt: fits a render of a stack of tracks with a few filters and
  transitions on a server; why not for creative work: no timeline.
- FFmpeg filter graph: fits the heaviest throughput; why not for a
  project a person must reopen: it keeps no editable timeline.
- OTIO plus an NLE: fits an editorial hand-over; why not for batch
  renders: it renders nothing itself ([OTIO](otio-scripting.md)).
