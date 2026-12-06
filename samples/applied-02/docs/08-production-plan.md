# 08 Production plan

Every step is drawn or computed in code. No paid step, no generation call,
no stock, no person, no location, no consent form needed.

| Step | Tool | Input | Output | Cost |
|---|---|---|---|---|
| 1 Type measure | Playwright (Chromium) | fonts | Arabic to Latin ratio | none |
| 2 Draw scenes | Remotion 4.0.250 (React, SVG) | `src/` | frames in memory | none |
| 3 Render | Remotion, headless Chromium, software GL | composition `reel-en`, `reel-ar` | intermediate H.264 (crf 8) | CPU time |
| 4 Sound | Node, `src/audio` (seed 20261206) | cue list | stems, mix, 48 kHz float | none |
| 5 Master | FFmpeg `alimiter`, `ebur128` | stems | `mix.wav` at -14.2 LUFS | none |
| 6 Encode | FFmpeg libx264, AAC | intermediate, mix | `out/rimal-reel-<l>-master.mp4` | none |
| 7 Measure | Python (numpy, Pillow), FFmpeg | the exports and lossless stills | `out/measurements.json` | none |
| 8 Sheet | Pillow | exported frames | `out/contact-sheet.png` | none |

Declared steps: all "drawn in code". Paid steps: none.

## Risks and fallbacks

| Risk | Fallback |
|---|---|
| Render fails in the environment | stop after documents; report (not met) |
| Arabic shaping wrong in Chromium | stop and report; never reverse letters by hand |
| File over 8 MB | lower the video bit rate; the encoder settings are in `tools/render.mjs` |
| Client's real packshot and mark arrive | replace `src/draw/Bag.tsx` label and lockup with the supplied files; re-run the checks |
| Client's counting rules differ (working days, cut-off) | change the terms line and re-check the card arithmetic |
| Ramadan, Eid or December peaks | pause if the five-day promise cannot be kept; ads with a rule, not a date, do not go stale |

## Re-run

`README.md` lists the commands. The render is deterministic: the same frame
rendered twice is identical (tested, `determinism` in the measurements).
