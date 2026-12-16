# cap-shaders lab

Four custom GLSL demos, one page each. Recipe:
`skills/web-developer/library/craft/cap-shaders.md`.

| Page | Technique |
| --- | --- |
| `01-gradient` | domain-warped simplex gradient, silk shading, grain, dither |
| `02-liquid` | hover lens and liquid transition between two screens |
| `03-flow` | stable fluids on half-float ping-pong targets |
| `04-glass` | raymarched bevelled glass over a real screen |

- `npm install`, `npm run dev` (port 4711).
- Stills: `NODE_PATH=$(npm root -g) node tools/shoot.mjs [prefix]`
  (SwiftShader, writes `shots/`). `Q="p=0.5" node tools/shoot.mjs 02`
  passes extra query. `--poster` writes `public/posters/`.
- Screens for demo 2: `node tools/make-screens.mjs`.
- Query: `tier=high|low|poster`, `still=1`, `t=SECONDS`, `bare=1`.
- Licences: `LICENCE.md`.

All lab/cap-* demos and their reference sites:
`lab/premium-bar/reference-pairs.md`.
