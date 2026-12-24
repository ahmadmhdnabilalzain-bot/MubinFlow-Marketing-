# Awards, media hand-offs, and the top ten for the build

Read 2026-12-11. All award facts are search summaries: "re-read".
Awwwards' own site could not be reached from this machine.

## How award-level sites are judged

- **Awwwards** (re-read; awwwards.com/about-evaluation via search):
  four weighted criteria: Design 40%, Usability 30%, Creativity 20%,
  Content 10%. A separate developer award has its own score (shown
  as x/10, with groups such as semantics and SEO, animations and
  transitions). A mobile track is reported at 70 of 100 on Google's
  mobile criteria. A site-of-the-day average near 8.0 is reported by
  one guide, not confirmed by Awwwards. Treat weights as the best
  public reading, not the rubric.
- **CSS Design Awards** (re-read): three axes: UI, UX, Innovation.
  Reported thresholds (secondary sites): website of the day above
  8.00, special kudos 6.0 to 7.99. No per-axis weights found.
- **FWA** (thefwa.com/about, fetched but the page held no criteria
  text): not established. Do not quote a rubric.
- What this means for the build [judgment]: awards reward design and
  usability first (70% on one reading), so a site that wows but
  cannot be used loses. The brief to the web developer is: a clear
  concept, strong typography and art direction, motion that has a job,
  fast on a phone, accessible, bilingual done properly, real content.
- We never promise an award or a score. A submission is the client's
  choice and costs the client money (spend: owner or client
  decision). The agency's own bar remains `docs/standards/
  quality-bar.md`: five leading companies would put it on their page.

## How the web developer asks the team for media

The pack says media comes from other agents; the build must make the
request a structured, checkable hand-off. Each request is one row on
the build's media sheet; the web developer never invents the media.

| Need | Asked of | Spec the request carries |
|------|----------|--------------------------|
| 3D model | generation-specialist (blender skill) | below |
| Textures, HDRI | generation-specialist, graphic-designer | below |
| Video loop, hero video | generation-specialist, film-editor | below |
| Generated pictures | generation-specialist, creative-director | below |
| Sound | sound-designer | below |
| Motion graphics, Lottie | motion designer in the team | below |
| Arabic and English words | copywriter, arabic-editor | below |
| Logo, icons, brand files | graphic-designer | per brand-kit |

Every row carries: purpose (which section, what job), the client's
source material and its licence, where it is used (scene, page,
breakpoint), the product-truth rule (a real product is built from
the client's data: `three-d-literacy.md`), deadline, owner, and the
fallback if it is late. Done when the person who ordered it can
open the file on staging.

### 3D models (.glb)

Glb 2.0, metres, Y up, origin at the base centre, scale 1 = 1 m;
triangles and draw-call budget from `02-engineering.md`; single
material per part where possible; PBR (base colour, metallic-
roughness, normal, occlusion); no embedded lights or cameras; named
nodes; pivots set for animation; Draco or Meshopt allowed;
textures KTX2 or PNG sources supplied separately. A turntable
render of it for approval; the label artwork unmirrored. Licence and
origin written. Source .blend kept.

### Textures and HDRI

Power-of-two sides, 2048 maximum (1024 for secondary); colour in
sRGB, data maps linear; tileable if repeating; one packed ORM map
(occlusion, roughness, metalness) where the pipeline allows; HDRI
as .hdr or .exr at 1k to 2k with the lighting intent named; delivered
as PNG or EXR sources, compressed to KTX2 in the build.

### Video loops

Seamless loop, 4 to 10 seconds, 1920 x 1080 (also 1080 x 1920 where
the layout is vertical), 24 or 30 fps, H.264 mp4 and VP9 or AV1
webm, no audio track for a background loop, 1.5 MB or less for
mobile (3 MB desktop) [judgment], a poster frame as WebP, first and
last frames matched, safe area marked for text overlay, colour in
BT.709. Muted, `playsinline`, paused under reduced motion.

### Generated pictures

Aspect ratios per breakpoint, minimum width 2x the display size,
delivered as PNG or high-quality JPG sources (the build makes WebP
or AVIF), safe area for text in both Arabic (right) and English
(left) layouts, the route-table row (`route-decision.md`), no
people or marks of real persons without the client's rights, no
brand marks unless supplied, label "illustrative" where real
products are not shown. Alt text drafted by the copywriter.

### Sound

Optional and off by default (autoplay audio is blocked and rude).
Per cue: purpose (hover, scene change, ambient), length, loop point,
format (mp3 or AAC at about 128 kbps plus ogg), loudness target
(about -16 LUFS integrated for UI beds [judgment]), no sound on
load, a mute control always visible, nothing for reduced motion
users unless they start it. Licence written.

### Motion and Lottie

A motion spec row per piece (trigger, element, property, values,
duration, easing, reduced-motion variant: `frameworks/
motion-design.md`), Lottie or dotLottie within the weight budget
(100 KB hero, 30 KB icon), no expressions the player lacks.

### Words in the scene

Arabic and English text delivered as final strings with the
reading direction, the font file and its licence; Arabic checked by
the arabic-editor and gulf-reader, with the attested-usage rule
(4cx); lengths for both languages (Arabic often runs longer).

## Top ten the build must include

1. A creative-web framework file for the web-developer pack: when to
   use 3D at all (the four jobs of motion), and the lightest route
   first (CSS, then video, then three).
2. The licence table of `01-stack-and-licences.md`, with GSAP and
   smooth scroll not used and Motion, three, R3F as default.
3. A 3D asset playbook: glb, Meshopt or Draco, KTX2, the budgets and
   the gltf-transform run, with a script-free checklist.
4. A device and frame budget with tiering, DPR cap, on-demand render,
   disposal, and a real-phone pass by a person.
5. A mandatory fallback ladder (scene, then video, then poster) and a
   no-WebGL test in every `qa-report`.
6. Reduced-motion rules for scenes and scroll (stills, no hijack),
   and keeping native scroll.
7. Canvas accessibility and SEO rules: content in HTML, labelled
   canvas, HTML controls, real URLs, scene as enhancement.
8. Arabic-in-scene rules: texture or shaped geometry, never raw
   text objects; Arabic gate and editor; mirrored layouts.
9. The media request sheet and the per-type specs above, wired to
   the generation-specialist, film-editor, sound-designer, arabic
   and copy roles, with licence and fallback on every row.
10. An awards note: what the judges weigh, no promised score, and
    the client owning the submission and its fee.

Also for the lead: the owner's no to GSAP covers every site; the
verdict for rendered pieces in `skills/motion-design/
tool-motion-libraries.md` should be read against it.
