# Study set: 20 award-level animated sites

Verified: 2026-12-15

Twenty sites that won attention for animation, studied for technique
in our own words: what each does, the art it rests on, our nearest
recipe, what our agent needs to match it, and an honest grade. No
code, text or picture is copied; we keep no screenshots. The list
comes from a public roundup of animated sites [S41121]; each site was
read with our own tools [S41101]-[S41120]. Where something could
not be seen it says "not checked".

The lesson of the set: the sites differ from a merely correct page in
their art (illustration, film, photography, authored 3D, sound) more
than in their code. Read [art ordering](art-ordering.md) to get that
art, and the [review loop](review-loop.md) to compare your page with
these sites on film.

## Grade: weekend or agency-scale

Every build states its grade in the `landing-page-build` record:
`grade: { level, premium, authored3d: [{ ref, what }] }`.

- **weekend** is the default. It is what one agent can ship with
  ordered pictures and loops, CSS, SVG and the WebGL recipes of this
  pack, and the Web Audio recipes for sound.
- **agency-scale** is allowed only when real authored 3D assets exist:
  at least one glb or gltf model, made in the Blender starter or
  supplied by the client (`media_render` route `shot`, mode `model`,
  exports one), listed in `authored3d` with its file
  reference (ending .glb or .gltf) and what it is.
- A render, a video of 3D, a generated picture of an object or a
  CSS trick is not an authored 3D asset. The grade stays weekend.
- Never promise agency-scale without the assets, in a pitch, a
  report or a build record. The quality reviewer treats such a
  claim as a fault.
- `premium` is a separate flag: true for a brand or agency site that
  sells on feel. Premium needs the [review loop](review-loop.md)
  whatever the grade.
- A reference site graded agency-scale here is a direction to learn
  from. A weekend page is not failed against it.

## The 20 by kind (grade in brackets)

### Art-led

- [Family](study-set-art.md): weekend
- [Money in Check](study-set-art.md): agency-scale
- [Marble](study-set-art.md): weekend
- [Hilos](study-set-art.md): weekend
- [Format](study-set-art.md): weekend
- [Paul Kalkbrenner](study-set-art.md): weekend
- [Agent Card](study-set-art.md): agency-scale

### Type and idea

- [Teamwork Graph](study-set-type.md): weekend
- [Locomotive Dynasty](study-set-type.md): agency-scale
- [Lando Norris](study-set-type.md): agency-scale
- [Josh Comeau](study-set-type.md): weekend
- [Jacquelyn Yakira](study-set-type.md): weekend

### Procedural shader, authored 3D and sound, custom engine

- [Stripe](study-set-3d.md): weekend
- [Max Milkin](study-set-3d.md): agency-scale
- [Igloo Inc](study-set-3d.md): agency-scale
- [Scale & Form](study-set-3d.md): agency-scale
- [Connected Earth](study-set-3d.md): weekend
- [Active Theory](study-set-3d.md): agency-scale
- [Bruno Simon](study-set-3d.md): agency-scale
- [Trionn](study-set-3d.md): agency-scale

## How to use an entry

1. Pick the kind your page's idea belongs to; do not pick by fame.
2. Read "Art it relies on" first: the art is the cost.
3. Order the art ([art ordering](art-ordering.md)) before building.
4. Use the nearest recipe; match what the entry says to match, and
   no more. State the grade.
5. Choose one to three of these sites as the references for the
   [review loop](review-loop.md).

## Sources

[S41121] the public roundup that listed the 20 sites. [S41101] to
[S41120], one per site, in entry order of `sources.md`.
