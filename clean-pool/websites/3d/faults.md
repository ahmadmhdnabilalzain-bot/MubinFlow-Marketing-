# 3D: What goes wrong, and what looks cheap

## D21. What goes wrong
| You see | Cause and cure |
|---|---|
| Black or grey model | no environment (`light.md`) |
| White burnt patches | exposure or emissive too high |
| Washed, pale colours | missing `OutputPass` or colorspace chunk |
| Flat white glass | no opaque background (H5) |
| Load error naming a decoder | set meshopt, KTX2 or Draco (`models.md`) |
| Floating | no contact shadow, or base not at y = 0 |
| Speckled or striped shadow | `bias`, `normalBias`, tight shadow box |
| Thing tiny or cut off on phone | frame by maths (`camera.md`) |
| Scene vanishes on phone | fog distances fixed (`shaders.md`) |
| Strap or cable ruins framing | box only the body (`skip`) |
| Page will not scroll | `touch-action` not set to `pan-y` |
| Smooth on desktop, jerky on phone | pixel ratio, bloom, shadow size |
| Text on glass unreadable | words beside, not over, or on a scrim |
| Black box behind a flame | its card has a black ground: additive blend |
| Table top smeared up close | a grain plane at true size over it |

Cheap looks to reject: one flat light, a default blue-grey background,
a floating thing, spinning for no reason (B29), glow on everything.
