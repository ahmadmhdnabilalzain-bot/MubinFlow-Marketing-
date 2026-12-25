# Teardown TS1, part 4: libraries, technique catalogue, what is not done

Continues `ts1.md`, `ts1-b.md` and `ts1-c.md` (source keys `[P]` probe,
`[S]` script text, `[N]` npm registry, `[L]` GSAP licence page, all
2026-12-11). Technique study only; no copying, no plan to reproduce a
named site's look.

## Libraries seen: licence and cost

Rule: only MIT, ISC, BSD or Apache-2.0 may become a dependency; the
rest is "owner decision" with its cost. Versions and licences are the
npm registry `latest` entry on 2026-12-11 `[N]`. "Seen" is where the
teardowns found it, `[P]` `[S]`.

Allowed (permissive list):

- three 0.187.0, MIT. Seen: Lando, Igloo, Abeto, Lusion (r158), Zentry.
- @react-three/fiber 9.8.2 and @react-three/drei 10.7.9, MIT. Not seen.
- lenis 1.3.30, MIT. Seen: Lando, Zentry. Smooth scroll.
- locomotive-scroll 5.1.2, MIT. Not seen.
- @rive-app/canvas-lite 2.59.0, MIT. Seen: Lando, Zentry (the sites
  load 2.26.4 and 2.10.1).
- lottie-web 5.13.0, MIT. Not seen.
- hls.js 1.7.5, Apache-2.0. Seen: Apple.
- scrolly-video 0.0.24, MIT. Seen as a chunk name on Zentry.
- split-type 0.3.4, ISC. Not seen.
- motion 15.0.2, MIT. Not seen.
- draco3d 1.5.9, Apache-2.0. Draco decoder seen on Lando, Igloo, Abeto.
- @gltf-transform/cli 4.5.1, MIT. Tooling to compress models.
- @dimforge/rapier3d-compat 0.21.0, Apache-2.0. A physics chunk is on
  Zentry (engine not confirmed).
- cannon-es 0.20.0, troika-three-text 0.54.0, howler 2.2.4, tone
  15.1.22, swup 4.10.0, three-mesh-bvh 0.10.1, all MIT. Not seen.
- @theatre/core 0.7.2, Apache-2.0. Not seen (its studio editor was not
  checked).

Owner decision (not on the permissive list). GSAP has since been
ruled out: it is not used on any site.

- gsap 3.15.1 with ScrollTrigger and SplitText: "Standard no charge"
  licence. Seen: Lando (3.13.0), Igloo (3.12.5), Abeto (3.11.5), Zentry
  (3.13.0). Free to use in commercial work "as long as end users are not
  charged a fee of any kind to use your product"; a one-off fee paid by a
  client to build the site is fine; tools that let users build visual
  animations without code, competing with Webflow, are prohibited;
  paying end users need a Club GSAP business licence. `[L]` Cost today
  for our client sites: nil. Club price not checked. Safer paths:
  `motion` (MIT), CSS scroll-driven animation, or our own tween code.
- postprocessing 6.39.6: Zlib (permissive, not on the list). Seen:
  Igloo, Abeto. The three.js example `EffectComposer` is MIT and covers
  bloom and depth effects. `[judgment]`
- ogl 1.0.11: Unlicense (public-domain style). Not seen.
- @splinetool/runtime 2.0.243 and @splinetool/react-spline 4.2.0: no
  licence stated in the registry. Seen: Zentry. Scenes are authored in
  Spline's paid editor; plan prices not checked.
- Rive editor: the runtime is MIT but files are authored in Rive's
  editor; plan prices not checked.

Not libraries but fonts: Aeonik, SF Pro, NB Architekt and the Zentry
display face are proprietary; Mona Sans and IBM Plex Mono are open
licences (not re-verified here). Never reuse a site's font. `[judgment]`

## Technique catalogue

Each technique once, in generic words. Difficulty: E (a day or less),
M (days), H (weeks, or needs a specialist). "Needs" is what the team
must supply. "Seen" lists the sites from this unit.

1. Fixed full-screen WebGL canvas behind live HTML.
   Seen: Lando, Lusion. M. Needs: a 3D scene.
2. Real-time 3D hero from compressed glTF models.
   Seen: Lando, Igloo. M. Needs: models, HDR maps.
3. Draco geometry, KTX2 textures, Meshopt in the loader.
   Seen: Lando, Igloo. M. Needs: an asset pipeline.
4. Environment-lit object (HDR or matcap lighting).
   Seen: Lando, Lusion. M. Needs: HDR maps.
5. Custom shader material set (noise, rim light, caustics).
   Seen: Lusion, Igloo. H. Needs: a shader writer.
6. Scroll-driven camera path through a 3D film.
   Seen: Igloo. H. Needs: 3D scenes, sound.
7. Virtual scroll (page not natively scrollable).
   Seen: Igloo, Lusion. H. Needs: an accessible fallback.
8. Smooth native scroll with inertia.
   Seen: Lando, Zentry. E. Needs: nothing.
9. Scroll-linked timeline (pin, scrub, stagger).
   Seen: Lando, Zentry. M. Needs: nothing.
10. Text split and reveal by line, word or character.
    Seen: Lando, Zentry. M. Needs: a word-only rule for Arabic.
11. Scroll-scrubbed video.
    Seen: Zentry, Apple. M. Needs: video loops.
12. Scroll-scrubbed image sequence.
    Seen: none in this unit. M. Needs: rendered frames.
13. Poster-then-video start (a still paints first).
    Seen: Apple. E. Needs: start-frame stills.
14. Video loops with mp4, webm, poster and a small mobile file.
    Seen: Apple, Zentry. M. Needs: loops.
15. Per-video pause control.
    Seen: Apple. E. Needs: nothing.
16. Offline 3D renders delivered as video and stills.
    Seen: Apple. M. Needs: renders.
17. Particles from instanced low-poly meshes.
    Seen: Abeto, Lusion. M. Needs: tiny meshes.
18. Shader mask page wipe (noise-driven reveal).
    Seen: Abeto. M. Needs: a mask texture.
19. Text baked to a texture inside the canvas.
    Seen: Abeto, Igloo. M. Needs: per-language art.
20. MSDF or glyph-atlas text in WebGL.
    Seen: Igloo, Messenger. H. Needs: Arabic shaping work.
21. Depth of field, bloom and colour look-up in post.
    Seen: Igloo, Messenger. H. Needs: tuning time.
22. Vector state-machine micro-interactions (Rive).
    Seen: Lando, Zentry. M. Needs: Rive files.
23. Vector page-transition clip (Rive).
    Seen: Lando. M. Needs: a Rive file.
24. Hosted 3D scene embedded through a runtime (Spline).
    Seen: Zentry. E. Needs: Spline scenes, plan cost.
25. Physics objects in the page.
    Seen: Zentry (names only). H. Needs: physics tuning.
26. Photo collage with parallax drift.
    Seen: Lando. M. Needs: photos.
27. Oversized condensed display type and numerals.
    Seen: Lando, Zentry. E. Needs: a font with an Arabic twin.
28. Stat blocks and season tables with big numerals.
    Seen: Lando, Zentry. E. Needs: data.
29. Card grid with rounded frames.
    Seen: Lusion, Apple. E. Needs: pictures.
30. Card carousel with scroll-snap and faded neighbours.
    Seen: Apple. M. Needs: nothing.
31. Sticky local nav with product name and buy pill.
    Seen: Apple. E. Needs: nothing.
32. Frosted glass nav (`backdrop-filter`).
    Seen: Apple. E. Needs: nothing.
33. CSS scroll-driven animation (`animation-timeline`).
    Seen: Apple. M. Needs: nothing.
34. Token set from a few named colours and a type scale.
    Seen: Lando, Lusion. E. Needs: the client's colours.
35. Sound design (music, cues, audio worker).
    Seen: Igloo, Lusion. M. Needs: audio.
36. Click-to-begin gate for sound.
    Seen: Messenger. E. Needs: nothing.
37. Device grading with a GPU block list.
    Seen: Active Theory. H. Needs: test devices.
38. Reduced-motion switch that removes video bytes.
    Seen: Apple. M. Needs: stills.
39. Locale twin with `dir="rtl"` set at the root.
    Seen: Apple. M. Needs: translation.
40. Whole experience under 1 MB through shader-made looks.
    Seen: Abeto. H. Needs: a shader writer.

Budgets seen `[P]` `[judgment]`: abeto.co 0.96 MB; Lando 7.0 MB; Zentry
home 6.1 MB; Igloo 15.2 MB; Lusion about 15 MB own weight; Apple 20.0 MB
(8.7 MB with reduced motion); Zentry `/about` 44.8 MB, a failure caused by
PNGs of up to 13 MB.

## What is common to all seven `[judgment]`

- Igloo, Abeto and Messenger leave an empty DOM and Lusion has a few
  headings, so search, screen readers and Arabic all fail there; Apple,
  Lando and Zentry carry real text.
- Only Apple handles reduced motion on purpose.
- Phones get the same heavy download on four of the seven (Igloo, Abeto,
  Lando, Zentry scripts); only Apple and Lusion serve a different set.
- Studios keep first-view weight low by streaming: small compressed
  models, one HDR, Basis textures, audio after a gesture.

## What is not done

- Active Theory's real experience: the site refused our software GPU
  (see section 5 in `ts1-b.md`), so sections, motion and 3D are not
  observed.
- Igloo scenes after the exploded-igloo shot; Messenger after the
  "BEGIN" button (we do not click); Lusion hover and cursor effects;
  Zentry home visuals (the loader never cleared in our lab).
- Easing curves, durations and frame timings (inside minified code).
- Real-GPU speed and total blocking time; field data; throttled runs.
- three.js version of Lando, Igloo and Abeto (a constant is present, the
  number was not read); GSAP Club price; Spline and Rive plan prices.
- Arabic Apple page body: only the root `lang` and `dir` were read.
- Font licences of the open faces were not re-verified.
