# Sector bar: healthcare, biotech and wellness

The least a website of ours may be in this sector, from five studies:
[Vibrant Wellness](../websites/vibrant-wellness.md) ("V", a lab's body
explorer), [M2 Clinic](../websites/m2-clinic.md) ("M"),
[Seed](../websites/seed.md) ("Se", a supplement shop),
[Google Cloud demos](../websites/google-cloud-healthcare.md) ("G", offline,
from films) and [Anima](../websites/anima-wellness.md) ("A", a builder's
template with invented content). A reviewer answers each point yes or no by
looking, desktop and phone. It is a bar to meet, never a scene to copy.

## Points a site must meet

1. Subject: one modelled or close-up object of the work (body, organ, tooth,
   product, machine) stands lit on its own ground on the first screen, at
   least a third of its height (V figure about 40% wide; M molar; Se jar and
   capsules; A bust in its room; G a cluster of machines). A general photo of
   a room or a smiling person does not count.
2. Material: close enough to read its surface, with its own soft light and
   highlights, never a stock photograph (V glass skin, warm organs; M satin
   enamel, copper rim; Se green glass and caustics; A matte plaster and mirror
   floor; G matte plastic and shadow).
3. It means something: the object answers a patient or buyer question, what
   is inside, what happens, where it sits, what is gained (V organs glow by
   area; M a cut section with canals every 6 s; Se a capsule parts to show
   fibre and powder in a 7 s loop; G pipes fill as a step is solved; A one
   object for each step).
4. It moves for the visitor: a press, drag, hover or scroll moves camera or
   object and answers within 1 s (V camera push 0.25 to 1 s; M drag and
   slider; G step press; A camera tied to scroll; Se menus and quiz).
5. Journey: at least 4 chapters or states, each changing the object, scene or
   ground (V seven systems; M ten service blocks; Se ten blocks; G four
   demos; A eight).
6. Each service or product has its own picture or model and its own words,
   not one card repeated (V, M, Se, G, A).
7. Signature moment: one change made for this subject, 0.2 to 2 s, never a
   plain cut (V glass figure forms from liquid in 0.6 s; M a light bar cuts
   and swaps in 0.9 s; Se capsule burst; G pipes fill in about 1 s; A one
   camera through rooms to a door that opens).
8. World: one palette with one accent, held on every chapter (M near-black,
   ivory, gold; Se greens and lime; V pale sky, blue; A dusty violet; G
   white with one colour a demo).
9. Arrival: is main content there within 2.5 s, the object then built or
    revealed by a composed move with the words following, and nothing holds
    the content: no loader, counter or gate?
10. Menu or map: the parts of the offer are one press away on every screen,
    and hovering shows what will open (V area list with organ glow; M
    header, slider and tabs; Se frosted panels 0.25 to 0.3 s; G home and
    icons; A header).
11. Buttons: at least 3 controls change more than their shade, within 0.5 s
    (V rings and rolling letters; M cursor ring swells; Se pale pill, arrow
    slides in; G accent outline; A soft halo).
12. Type: two text faces at most, a display headline arriving by a move (V 80
    px letters rising from a mask; M 96 px; A 47 px at 720 high, one italic
    word; Se small label types itself).
13. Words: one idea a screen, in the page as real text, in the words of the
    person who reads it (M second person, fears first; Se headlines 5 to 10
    words; A 4 to 9. V writes for practitioners, which patients must not be
    given).
14. Pictures and loops made for this client (M clinic photographs and a film;
    Se studio stills and macro; V process animations; G own models; A own
    3D rooms; no stock faces anywhere).
15. Phone: composed for itself, object first, one column, full-screen menu or
    bottom drawer, touch for every action (V; M; Se; A).
16. Smooth: does it scroll and answer smoothly on an ordinary laptop and
    phone (60 frames a second is the aim)?
17. Sells: a visitor can book, buy or ask from every screen, and sees a price
    or "from" figure before contact where the client has one (M prices and a
    booking button everywhere; Se price and sticky buy bar; V has neither and
    is below the bar here).

## Principles for a scene (never a scene to copy)

- Let one object be the map: each part opens its own page of facts.
- Show on hover what a press will open.
- Cut or open the object to show what cannot be seen from outside, and let it
  play by itself on a slow loop before anyone touches it.
- A service that cannot be photographed can be a small machine operated step
  by step.

## How it still sells

The service and who it is for in one sentence; clinicians or makers by name,
what was checked, reviews with a source; booking or a short form (name, phone,
consent box left unticked), hours and address at the foot; price where the
client has one, never invented. Health words come from the client and are
checked for the UAE market; no site of ours promises a cure or an outcome.

## Typical weak versions

- A smiling stock model, three icon boxes and blue and white.
- A spinning organ that teaches nothing.
- Beautiful rooms with no person, price or working booking (A).
- Long clinical text for practitioners shown to patients (V).
- Sound that starts by itself and has no switch on the phone (V).
- A form that asks for a diagnosis before a name.

## How to build it

A recipe says how a studied site did it. Where it draws a picture, object or
scene in code (lines, rings, discs, particle shapes), that is their choice,
not ours: ours come from a real model, a picture model or the client, and
code only moves and lights them (5bd). Lettering may be code, at top craft.
Their libraries are their choice too: we never use GSAP, and we keep
native scroll with no smooth-scroll library.

- Glass body (V): low-detail figure with a glass shader, separate organ
  meshes that glow, a camera position per area, dots anchored in 3D with
  page labels. Three.js and GSAP named by the scripts. Guides:
  [threejs][three], [materials][mat].
- Teaching tooth (M): accurate whole and cut models, a studio rig with a
  reflective floor, a light-bar sweep that swaps them, a clip plane driven by
  scroll. Models .glb of 0.7 to 1.8 MB, react-three-fiber.
- Parting capsule and jar (Se): no 3D file loads, so these are most likely
  films; our reading. Guides: [video from image][vfi], [product shots][cgi].
- Machine demos (G): simple solids in an isometric view, state fills per
  step, fade to white. Whether live or baked is not known.
- Room walk (A): modular arches and a camera path keyed to scroll, one baked
  light rig, a reflective floor. Guide: [camera][cam].

## What a small UAE client can have

- Kept: one real object of the service that explains something, a choose-a-
  part map, one change made for it, price "from" and booking on every screen.
- Made smaller: one model for the main service and photographs for the rest;
  a generated or filmed loop in place of live 3D; a slider of before and
  inside views; under 5 MB; the client's clinician approves every model
  and line.
- Never dropped to stock photo and icon boxes.

## Also

A floor that most tidy sites pass, so it is not the bar:

- Sound off until asked, with a switch on every screen size.
- Body text about 16 px; no tiny spaced capitals carrying facts.
- Every button leads somewhere real; a designed not-found page.
- A keyboard visitor sees where they are.
- Phone has a tap to call or message button.

[three]: ../../../web-library/open-3d-threejs.md
[mat]: ../../../blender/three-d-materials.md
[vfi]: ../../../media-generation/video-from-image.md
[cgi]: ../../../media-generation/cgi-product-shots.md
[cam]: ../../../web-library/open-3d-drei-2.md
