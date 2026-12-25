# Surfaces (ambientCG, 1K: colour, normal, roughness)

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

| Pin id (`tex:`) | What it is |
|---|---|
| `Travertine009` | pale polished stone |
| `Travertine005` | dark brown stone |
| `Marble012` | white and grey marble |
| `Marble016` | black marble, fine veins |
| `Onyx015` | soft banded onyx |
| `Plaster007` | pale worked plaster |
| `Wood096` | pale pine with knots |
| `WoodFloor051` | warm oak strips |
| `Leather037` | tan grained leather |
| `Fabric030` | grey woven cloth |
| `Fabric062` | off-white waffle cloth |
| `Metal009` | brushed steel (set `metalness: 1`) |

How to choose: by the client's own shop or product. Ask for a photo of the
real counter or cloth; use the closest, or make it from the photo.

How to use: colour map in sRGB; normal (`NormalGL`, not DirectX) and
roughness left linear; `RepeatWrapping`; anisotropy 8. One tile is one metre
in our recipe: set `repeat` from each face's size, or veins stretch.

What makes it look cheap: one tile stretched round a cylinder; a repeat you
can count; a box with razor edges (round them); marble on everything.

Phone: each map costs decoded memory. Shrink to 1024 px or less for a phone
and turn to WebP or KTX2 (`optimise` in `packages/asset-pipe`).
