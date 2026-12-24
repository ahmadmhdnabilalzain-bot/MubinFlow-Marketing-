# Study set: type and idea sites

Verified: 2026-12-15

Five sites carried by type, an idea or a conceit. Part of the
[study set](study-set.md); read the grade rule there first.
Technique only; never copy a site's code, design or assets.

### Teamwork Graph (https://teamworkgraph.com)
- Kind: type and idea
- What it does: A product page for a work-data graph. Big counters
  tick up, benchmark percentages count from zero, tabs for terminal and
  agent hosts swap, and sample-question chips lead to a demo. Many
  small things move rather than one big scene.
- Art it relies on: illustration (small vector icons and avatars),
  type, product UI imagery. No film, 3D or sound found.
- Technique and our nearest recipe: a script-built page (a single
  root element, empty until the script runs) with about 70 canvas
  mentions and 20 observer uses in the bundle, so counters and effects
  start when in view. Which parts are canvas is not checked. Nearest:
  [micro-interactions](cap-micro.md),
  [kinetic type](cap-kinetic.md),
  [scroll sequences](cap-scrollseq.md),
  [layout beats](layout-beats.md).
- To match it, our agent needs: a counter component that runs once in
  view; a set of 20 to 40 small icons in one drawn style; tab and chip
  states (hover, focus, pressed); reduced-motion static numbers.
- Grade: weekend, because it is counters, icons and state changes that
  our micro and kinetic recipes cover; the icon set is the main order.
- Source: [S41109]

### Locomotive Dynasty (https://six.locomotive.ca)
- Kind: type and idea
- What it does: A studio's six-year anniversary page. Gold serif
  years and short boastful lines appear as you scroll, then a
  results table lists each year's awards, with a play button over
  a film.
- Art it relies on: film (five short looping clips plus a main
  film, credited to an outside film studio); photography or a
  3D still of a ring in the first screen (seen only in the
  article's picture, not checked live); no WebGL on the page.
- Technique and our nearest recipe: Static Astro page, a scroll
  library driving data-scroll attributes (29 found), clips that
  start and stop when in view, and four typefaces (an editorial
  serif, a thin serif, a grotesk, a script). Nearest:
  [Type signatures](layout-type-signature.md),
  [Motion choreography](layout-motion.md),
  [Scroll sequences](cap-scrollseq.md). No recipe yet for the
  film itself.
- To match it, our agent needs: a one-minute brand film and five
  loops (order, or generate and edit); a licensed serif and
  script pair; the type-signature recipe for gold on black;
  the pin and scrub recipe for the year chapters; a poster and
  muted-autoplay check; reduced-motion and phone checks.
- Grade: agency-scale. The film and the ring art carry it, and
  we cannot make that film; the scroll type alone is weekend.
- Source: [S41110]

### Lando Norris (https://landonorris.com)
- Kind: type and idea
- What it does: A driver's home page. Huge uppercase lines and
  rolling strips of type move across photo-led chapters, and
  buttons and the menu answer the pointer with drawn motion.
- Art it relies on: photography (many race-day photographs in
  webp); illustration as animation files (21 canvases carry
  data attributes for a vector animation player with state
  machines, hover and scroll triggers); a variable sans font.
- Technique and our nearest recipe: Built in a no-code site
  builder, with custom scripts from an outside studio, a smooth
  scroll library (Lenis named 12 times), a vector animation
  runtime for transitions and buttons, and CSS marquee strips
  (about 14 marquee blocks). Nearest:
  [Kinetic type and transitions](cap-kinetic.md),
  [Page transitions](cap-transitions.md),
  [Microinteractions](cap-micro.md),
  [Motion choreography](layout-motion.md). No recipe yet for
  authored vector state machines.
- To match it, our agent needs: a photo set supplied or generated
  and graded as one series; a marquee and kinetic-type recipe;
  our transition recipe; simple CSS or SVG hover replies in
  place of the authored animation files (flag as weaker).
- Grade: agency-scale. The photography and the authored
  animation files are the product; our marquee type alone is
  weekend.
- Source: [S41111]

### Josh Comeau (https://joshwcomeau.com)
- Kind: type and idea
- What it does: A personal home page that answers the visitor:
  elements tilt, spring and light up as you move, and there is
  a small surprise at the foot. A friendly character stands
  among clouds, in light and dark versions.
- Art it relies on: illustration (the character is a flat image
  pair, light and dark, webp with png fallback; no live 3D
  found); inline SVG (45 counted on the home page).
- Technique and our nearest recipe: A React and Next app, no
  canvas and no video. SVG and CSS carry the replies. A spring
  library string is present in the loaded scripts, so the claim
  "no animation library" is not confirmed; not checked in
  depth. Nearest: [Microinteractions](cap-micro.md),
  [State matrix](layout-states.md),
  [Physics](cap-physics.md).
- To match it, our agent needs: one drawn mascot or object set
  in light and dark (generate and clean); the microinteraction
  recipe; the state matrix; reduced-motion handling; a check
  that every reply lasts under a second.
- Grade: weekend. It is CSS, SVG and spring easing we hold;
  the only art is one character image pair.
- Source: [S41112]

### Jacquelyn Yakira (https://www.jacquelynyakira.com)
- Kind: type and idea
- What it does: The page is a fake desktop: menu bar with clock,
  a Dock, and windows (Notes, Profile, Work, Passion) the visitor
  opens and drags. Her details sit inside the Notes window over
  a pastel backdrop.
- Art it relies on: photography (a city skyline image and a
  backdrop picture); brand logos as SVG; no film or 3D.
- Technique and our nearest recipe: A single-page React app
  (React named 128 times in the bundle; a draggable window
  system, 85 mentions; three.js strings 12, use not checked).
  Content renders only after scripts run. Nearest:
  [Microinteractions](cap-micro.md),
  [Physics](cap-physics.md),
  [Layout system](cap-layoutsys.md). No recipe yet for a
  window manager; phone layout needs
  [Phone](layout-phone.md).
- To match it, our agent needs: a window and Dock component
  with focus order and keyboard close; a backdrop image
  (generated); app icons generated or supplied as files; a phone
  fallback that
  becomes a plain list; a crawlable text version for search.
- Grade: weekend. All of it is DOM, CSS and a small script;
  the risk is accessibility and phone, not art.
- Source: [S41113]
