# Food and hospitality: a menu that turns and reveals, without the tax

Use when a restaurant, café, bakery, caterer, hotel dining room or food brand
wants more than a PDF menu: a dish that rotates, a menu that reveals each plate,
a room you can feel. It extends
[scene craft](../../frameworks/scene-craft-techniques.md),
[3D asset rules](../../frameworks/3d-asset-rules.md) and
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md); the playbook is
[3D menu site](playbook-restaurant-3d-menu-site.md).

Verified: 2026-12-13. Evidence: five food, hotel and consumer pages and
a practitioner write-up for restaurant sites [S704]; a three.js food
page that lifts burger layers apart [S706]; the 41-site teardown [S724].

## 1. What the field does

None of the five food and hospitality pages asked for a WebGL context.
A fine-dining restaurant opened on one photograph and "Book a table";
a hotel group on a video, an icon row and a consent card; a drinks
brand on character art with a pop-up over it. [S724] The rich examples
come from developers' studios: an image that warps toward the pointer,
a scrubbed menu sequence, a dish whose layers lift apart. [S704][S706]
So 3D is a choice that must beat a photograph and a button.

## 2. Does a dish need 3D?

- **Rule**: ask what the visitor decides. If it is "where to eat
  tonight", a photograph and the booking path win. If it is "what is in
  it, how is it made, what size", a turning or layered dish helps.
- **Default**: photograph, price and a reserve or order button first;
  add one of the three options below only for the 6 to 10 hero dishes.
- **Option 1, image with depth**: a still photograph and a shader that
  shifts it toward the pointer or device tilt. Cheapest; one 150 KB
  image per dish. [S704]
- **Option 2, turntable**: 36 to 48 frames or a 1.5 MB loop, rendered in
  Blender from a modelled or scanned dish, played by scrub or tap.
  Works on every phone ([video-led pages](../../frameworks/video-led-pages.md)).
- **Option 3, real-time dish**: one glb per hero dish, 600 KB
  compressed with 1024 textures as a starting point [judgment], loaded when the
  dish is one swipe away, one shared canvas. For layered dishes (a burger, a
  cake, a mezze board) lift the layers apart on scroll. [S706]
- **Depart when**: the venue has no dish photographs yet; ask the client
  for them (we sell no shoot). Without them, no model of a real dish.
- **Trap**: a 3D dish that looks like plastic. A bad model sells worse
  than a good photograph. Get the model checked against the food by the
  chef before it goes live.

## 3. One stage, many dishes

Build one canvas and one renderer; swap the model and free the old one.
Built and run (three.js 0.170, Playwright 1.63 with Chromium, software
graphics): 30 swaps among three
stand-in dishes kept at most 4 geometries alive and 1 at the end, with
1 shader program; no leak.

```js
import * as THREE from 'three';
// One stage, many dishes: swap the model and free the old one.
export function makeStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
  cam.position.set(0, 1.2, 4);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x332211, 2.2));
  let current = null;
  function dispose(obj) {
    obj.traverse((o) => {
      o.geometry?.dispose();
      const mats = [].concat(o.material || []);
      for (const m of mats) { m.map?.dispose(); m.dispose(); }
    });
  }
  return {
    renderer, scene, cam,
    show(build) {
      if (current) { scene.remove(current); dispose(current); }
      current = build(THREE);
      scene.add(current);
    },
    frame(t) {
      if (current) current.rotation.y = t / 1000;
      renderer.render(scene, cam);
    },
  };
}
```

- **Rule**: the DOM menu (names, descriptions, prices in AED, allergens
  as the venue states them) exists in the HTML; the stage is a view of
  the selected item. The list works with the canvas off.
- **Default**: a snapping row or column of dish buttons; selecting one
  calls `show`. Keyboard: arrow keys and Enter; the canvas has no
  focus trap.
- **Trap**: not disposing. Rule 8 of the asset rules applies; this
  pattern is how.

## 4. Image with depth, written and run

An original shader: the photograph's brightness stands in for depth, so brighter
pixels move more as the pointer pulls. Built and run: pulled by a vector (same
setup) it changed 158,826 bytes of a 320 by 240 frame; with the strength back at
zero the frame was identical to the first (0 bytes changed); the graphics error
flag stayed 0. The technique is described in [S704]; this code is our own.

```js
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;
const fragmentShader = `
  uniform sampler2D uImage;
  uniform vec2 uMouse;      // pointer, -1 to 1
  uniform float uStrength;  // eases to 0 when the pointer is idle
  varying vec2 vUv;
  void main() {
    float depth = texture2D(uImage, vUv).r;   // brightness as depth
    vec2 uv = vUv + uMouse * uStrength * depth * 0.08;
    gl_FragColor = texture2D(uImage, uv);
  }`;
const mat = new THREE.ShaderMaterial({
  uniforms: u, vertexShader, fragmentShader,
});
```

Ease `uStrength` back to zero when the pointer stops so the dish
settles; clamp the pixel ratio at 2 and pause off-screen
([first frame and gates](first-frame-and-gates.md), sections 7 and 8).
Reduced motion: strength stays 0.

## 5. The booking path is the page

- The reserve button, the telephone number, opening hours and a
  WhatsApp link are server-rendered and work before any script. [S704]
- A restaurant that cannot be booked from the first screen has failed
  however good the dish looks. One consent bar, bottom, 20 per cent of
  the screen at most.
- Done when a visitor on a phone can book in three taps from the first
  screen with JavaScript off.

## 6. Arabic and right to left

Where the client chose Arabic, the dish rail mirrors; dish names, descriptions
and prices
are HTML text in each chosen language (never drawn on the 3D canvas); numerals
follow
the client's style; the Arabic type pair is tested at the sizes used on the menu
([scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md)). The
teardown found Arabic alternates on 1 of 5 hospitality sites. [S724]

## 7. Search

Each hero dish has its own URL and heading in the HTML, with the menu in
structured data where the venue wants it
([structured data](../../frameworks/structured-data-redirects.md)). A menu that
exists only inside a canvas cannot be found or read aloud. See
[bilingual and crawlable rich sites](bilingual-and-crawlable-rich-sites.md).

## 8. Failure modes

- Heavy hero film on a dining page that people open in a hurry.
- A pop-up for a newsletter over the booking button.
- Halal, allergen or dietary claims made by the site rather than
  supplied and signed by the venue. The venue states them; the site
  displays them.
- A dish model loaded for every item at once.

## Fits and does not fit

Depth image fits venues with good photographs; it does not fit layered dishes.
Turntable fits solid single dishes; real-time fits layered or assembled dishes
and costs most. Plain photograph and button fits a venue whose guests decide by
location and hours; the site still carries one of the three depths
(5bb). Say why for this venue and why not the neighbours.
