# Banned patterns, part 2: rulings, anti-cheap, anti-AI-look (4se)

Companion to `ui-bans.md` (4sd). Same scope: every agent, every
screen, site, app, deck, picture and film, for clients and for us.
The test for everything: nobody who sees our work could say it was
made by a machine in two minutes; it reads as premium, crafted work.

## A. Where old guidance and 4sd disagreed: the ruling

1. Dividers: 4sd wins. Hairlines are 0.5 px at about 6 per cent.
   Focus rings are not dividers: they stay clearly visible (a 3 px
   outline offset 2 px, 3:1 against control and page) on every control.
2. Shadows: 4sd wins. A floating layer (dialog, menu, sheet) gets its
   depth from a lighter surface, a top-edge specular catch and a very
   soft ambient occlusion: large blur, at most 8 per cent, tinted with
   the page's ink.
3. Motion: 4sd wins for layout, modals, sheets and tabs (springs at
   stiffness 300, damping 28, mass 0.8). A colour or opacity fade of
   150 ms or less may stay ease-out. Reduced motion turns both off.
4. Badges: 4sd wins. A 4 px glowing dot and neutral text.
5. Fonts: Inter Display for English headings of 20 px and above; Inter
   (text cut, or the variable font's optical size) for body and
   labels, because Display is drawn for large sizes and reads worse
   small. Arabic: IBM Plex Sans Arabic. A client brand's own font is
   kept (4lu). Roboto only when a government client must follow the UAE
   government design system.
6. Icons: 4sd wins. 1 to 1.25 px strokes; 1.25 px at 16 px and below.
7. Cards: 4sd wins. No border-plus-shadow boxes; alignment and space.
8. Scrollbars: both hold. The page keeps its native scroll (never
   hijacked or hidden); containers and modals get a thin styled bar
   that shows on use.

## B. Against cheap and basic design

Type and hierarchy
- At most two families. One display moment per view; everything else
  steps down by a fixed scale.
- Display headings tracked tight (-0.02 to -0.04 em from 40 px, -0.01
  to -0.02 em from 20 to 40 px); never letter-spaced lowercase, never
  tracked Arabic. Body lines 60 to 75 characters. No centred
  body text longer than three lines.
- Every number, date and price uses tabular figures and one format.

Space and grid
- A 4 / 8 point grid and a content max-width. Sections breathe (96 px
  or more between them on desktop).
- No more than three corner radii in one product; never a large
  radius on everything.

Colour
- The accent covers at most about 10 per cent of any view.
- Neutrals are tinted with the brand hue; never flat grey such as
  #888, never pure white. Pure black is free to use (5bb).

Components
- Never ship a component library's defaults unstyled (the stock
  shadcn, Bootstrap or Material radius, ring, blue and focus look).
- Every state is designed: empty, loading (a skeleton of the real
  shape), error (what happened, what to do), success, offline.
- No layout shift. Focus, hover, pressed and disabled are drawn for
  every control. One icon family only. No emoji as icons.
- Buttons name the action ("Choose this concept"), never "Submit",
  "Click here" or "Learn more" alone.

Imagery
- Art-directed: one light direction, one grade, one lens feel across a
  page. No mixed illustration styles. Nothing stretched, pixelated or
  upscaled into mush. No text baked into pictures.
- No stock clichés: handshakes, people pointing at laptops, headset
  agents, lightbulbs, chess pieces, puzzle pieces, rocket launches.

Data
- No 3D charts, no pies with more than four slices, no rainbow
  palettes; label lines directly; one accent for the point that
  matters.

Finish
- Favicon, app icon, social share image and page titles set for every
  page. Judged at 390 and 1440 px, English and Arabic, light and dark
  where both exist.

## C. Anything that looks machine-made: avoid all of it

Pictures (the judge rejects a picture that shows any of these)
- Waxy or plastic skin, over-smooth surfaces, airbrushed faces.
- Hands with extra, merged or bent fingers; broken jewellery, cutlery
  or tools; melted or garbled text, signs, logos or labels.
- Impossible architecture, wrong reflections and shadows, objects
  fused into each other, repeated faces in a crowd.
- The default generator look: teal-and-orange grade, dreamy haze,
  lens flare and bokeh on everything, over-saturated HDR, every
  subject rim-lit and centred on a pedestal.
- A generic smiling team at a laptop; generated portraits of people
  who stand for a real business.
- Glowing brains, circuits, robots, orbs, sparkles and magic wands
  used to mean "smart".
- Pictures on one page that do not share light, grade and style.

Layout
- The stock landing template in its usual order: a "New" pill with a
  sparkle, a headline with one gradient word, two buttons, a "Trusted
  by" logo strip, three feature cards with icons in tinted squares, a
  testimonial carousel, three price tiers with "Most popular", an FAQ
  accordion. Any page that reads as this formula fails.
- Purple-blue gradient blobs, mesh or "aurora" backgrounds as filler;
  glass cards floating over random blurred blobs.
- Gradient text on headline words. An icon on every heading. Sparkle
  icons anywhere.
- Fake dashboards in mock-ups: random bars, lorem labels, numbers that
  do not add up.

Motion
- Every block fading up on scroll with the same stagger.
- Particle fields, "thinking" dots where nothing is being made,
  typewriter headlines.

Words, English (with the anti-ai-writing skill)
- Unlock, elevate, empower, seamless, effortless, revolutionise,
  supercharge, cutting-edge, game-changer, next level, harness the
  power, navigate the landscape, delve, tapestry, testament, journey
  (for a purchase), "in today's fast-paced world", "look no further",
  "whether you're X or Y", "it's not just X, it's Y".
  The one shared list, both languages: `org/stock-words.json`.
- Rule-of-three lists everywhere, a dash in every sentence,
  exclamation marks, Title Case On Every Heading.

Words, Arabic
- Sentences that read as translated from English; calques and English
  word order.
- Stock phrases: "في عالمنا المتسارع"، "حلول مبتكرة"، "نقلة نوعية"،
  "الارتقاء بأعمالك"، "لا تبحث بعيدًا".
- Mixing dialect and formal Arabic in one piece (4rh).

## D. How it is enforced

- Each item that code can see is in `tools/check-ui-bans.mjs`; the
  rest are criteria in the visual, picture and copy judges, and a
  breach fails the work.
- Every generated picture passes a "would a viewer guess this was
  generated?" judge before use; a yes means it is remade.
- Every page and screen is asked the same question as a whole.



## E. Artwork, illustration and media (zero tolerance)

Banned
- Hand-coded inline SVG drawing scenes, objects, products, arches,
  bottles, people or abstract shapes. Code draws only lettering (5bd),
  small one-colour UI icons (16 to 24 px, 1.25 px stroke) and bars or
  lines of real figures.
- Flat 2D geometric vector art: solid-colour CSS shapes, flat arches,
  unlit minimal silhouettes, Corporate Memphis figures.
- Wireframe placeholders: a website, post or brand concept shown as
  coloured rectangles or grey blocks. Every preview looks like the
  live, high-resolution, finished deliverable.
- Flat pastel or beige template cards (#F5F2EB and the like) with
  solid black or green boxes and plain borders.

Required instead
- Brand and content previews ("Choose your direction", "Content
  approval"): studio-lit editorial photographs or photoreal 3D
  renders (real glass with caustic refraction, architectural shadow,
  tactile paper and stone), always made with our picture models (Nano
  Banana 3, Flux 3.1 or Muse Image 2, by kind of picture).
  No stock or free-library photographs. Never CSS or SVG drawings.
- Website and app previews ("Your website"): live, styled viewport
  frames with real type, glass depth and real assets.
- Ambient and decorative elements: a shader that lights, bends or
  grades a real picture, film or model, or a 3D scene from a supplied
  model or a Blender render, under a film-grain overlay. Code draws no
  object, liquid, smoke or scene (5bd).

Self-audit before any UI ships (code-checked)
1. Any <svg> larger than 28 px that is not lettering (5bd) or bars and
   lines of real figures fails: replace it with a photoreal image or a
   3D canvas.
2. Any solid-fill element used as decoration or illustration fails.
3. Any flat light-mode card layout in our app or an in-app preview
   fails: it becomes dark obsidian glass (heavy backdrop blur, 0.5 px
   hairlines). A client's own site keeps the palette of the concept the
   client chose, but never flat template cards. Pure black is free to
   use (5bb).
