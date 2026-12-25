# Light environments for live 3D (HDRI, 1k, about 1.5 MB each)

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

An HDRI here lights and reflects. It is never the page's background: that is
a stock photo (B15), and a visitor knows it. Code: `scene.md`.

| Pin id (`hdri:`) | Looks like | Use for |
|---|---|---|
| `studio_small_09` | crisp studio, two soft lamps | default: products |
| `studio_small_08` | the same, a little softer | glass, skin care |
| `studio_small_03` | black room, hard highlights | dark, luxury metal |
| `brown_photostudio_02` | warm room with windows | food, wood, leather |
| `kloofendal_48d_partly_cloudy_puresky` | blue sky, cloud | outdoors |

How to choose: by what the shiniest part should reflect. A mirror shows the
whole environment, so look at the reflection before the colour.

How to use: `scene.environment` with AgX tone mapping, exposure 1.15, and
one directional key for the shadow. The HDRI gives no shadow of its own.

What makes it look cheap: a flat grey studio on metal (everything looks like
plastic); a city street reflected in a product sold in the UAE; no contact
shadow; glass over a plain background, where it shows nothing to bend.
