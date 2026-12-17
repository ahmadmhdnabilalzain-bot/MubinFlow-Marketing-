# w-hx-d3: HorizonX part d, share i % 3 == 1

284 of 853 URLs (sorted `urls.txt`, `--mod 3/1`), all read and captured
(desktop, phone, recording), none refused, none behind a bot check.
Rows: `org/horizonx-catalogue/d3.json`. Captures: private references
repository only, listed in `shots.sha256` (852 files, pushed, pulled
back and matched).

| family | URLs | we hold something like it | gap |
|---|---|---|---|
| tool-editor | 118 | 86 | 32 |
| shader | 84 | 53 | 31 |
| texture | 28 | 18 | 10 |
| logo | 25 | 25 | 0 |
| mockup | 15 | 10 | 5 |
| cursor | 14 | 9 | 5 |

"Hold" means a file maps to the technique; each row still carries the
family-level gap (what the whole family needs), so no family is closed.
Tier shown: 25 free, 131 free to view with export dialog open, 128
export members only.

## Strongest things we lack, and the unit that closes each

1. Shader editor with live controls and MP4, React, Svelte export
   (31 shaders unmatched): shader-editor.
2. Mockup scene editor (device or pack, camera, lights, shadow, motion;
   Daylight Tablet, Glass Tile, Night/Rock/Slim Laptop): mockup-studio.
3. Image to ASCII art and pixel-art converters, with controls and
   PNG, JPEG, SVG export: image-effect-editor.
4. Cursor effects library (bit-heart, click-burst, dot-trail,
   flashlight, particle-web) copied as HTML, Svelte, React:
   cursor-library.
5. 3D and depth tools (3D Switch, Depth Scan, Glass Ball, Glass Slab
   Crystal, Face Warp): component-library with a WebGL stage.
6. AI Prompt Composer and prompt export for components:
   component-library.
7. Motion text tools (Marquee, Jumbotron, Echo Blur, Fading Blur):
   image-effect-editor.
8. Textured weave and lattice looks (Gilded Weave, Sky Lattice, Black
   Ice, Winged Reverie): image-effect-editor.
9. Morph and tooltip components (Cross Morph Checkbox, Bounce Tooltip,
   Channel Zoom, Cinema Ticket): component-library.
10. Named shader looks catalogue (Chladni Resonance Plate, Concentric
    Fresnel Lens, Crimson Laser Louvers and more): shader-editor.

Run: `harvest.log` (284 lines, all 200). Scripts are a copy of part d's.
