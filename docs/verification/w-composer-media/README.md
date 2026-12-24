# The composer places the order's made media (2026-12-24)

Whole stand-in order (stand-in seats, no paid call): composed, built with
the real hardening, served locally and opened in Chromium on this
four-core container. Media: films and a 24-frame set from an earlier real
Blender render, and the lab's bottle model.

Sheets: `film-and-3d.jpg`, `frame-set.jpg` (top row 390x844, bottom
1440x900); `arabic-and-track.jpg` (desktop start and middle of the scroll
track, Arabic desktop mirrored, Arabic phone). Both builds: 0 page
errors, no sideways scroll, the gate's media plan written.

| page | width | first paint | bytes at load | after scroll |
|---|---|---|---|---|
| film+3D home | 390 | 136 ms | 1,266 KB | 1,335 KB |
| film+3D home | 1440 | 88 ms | 1,266 KB | 1,337 KB |
| film+3D marketing | 390 | 84 ms | 876 KB | 944 KB |
| film+3D marketing | 1440 | 112 ms | 876 KB | 946 KB |
| frames home | 390 | 228 ms | 565 KB | 565 KB |
| frames home | 1440 | 372 ms | 542 KB | 582 KB |
| frames marketing | 390 | 88 ms | 175 KB | 175 KB |
| frames marketing | 1440 | 92 ms | 152 KB | 192 KB |

Local server: the times say nothing of a visitor's network.

Loading: no film or model is asked for at load (each starts two or more
screens down, or 1.8 screens on a phone). The frame set's section starts
within one screen on a phone, so its frames are asked at load there.

Weight to note: a page with the live 3D model carries a 750 to 860 KB
page script (about 204 KB gzipped) against 27 KB without it. It is the
3D engine, loaded with the page even though the model itself waits.
