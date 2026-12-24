---
name: external-bridge
description: >-
  How the motion skills brought in from public sources map onto this
  product's tools. Those skills were written for an agent with a shell:
  they say to write index.html, run a renderer and install packages.
  Here an agent has no shell and writes no files; it sends a page to
  the render tool. Read this first, before any skill under
  skills/external, and whenever one of their lines names a command.
---

# Bridge to the brought-in motion skills

Our own text. Held with the skills it explains, listed before them.

## What you are and are not

You have no shell and write no files. You cannot install, fetch, run or
serve anything. The skills beside this one were written for an agent that
can. Take their craft: the structure, the rules, the numbers and the
checks. For every command in them, use the row below, or do nothing.

## Command to tool

- **Write `index.html` or `demo.html`:** write the page as text and send
  it as the source of `media_render`, route `scene`.
- **Run the renderer for stills:** `media_render`, mode `stills`, with the
  times of your beat sheet. A contact sheet comes back.
- **Run the renderer for a draft:** `media_render`, mode `draft`, the
  moving check at half size without blur.
- **Run the renderer for the final:** `media_render`, mode `final`, once,
  after the stills and the draft have been read.
- **Look at the stills, the storyboard, the frame scan:** read the frames
  and measures the tool returns. Write "not checked" for what you were
  not given.
- **Install tools, set up a folder, check a version:** nothing. The render
  service holds its own tools.
- **Fetch fonts, footage, faces, music or sounds:** nothing. See
  "What goes into a page".
- **Serve a folder, hand over a link:** nothing. The host stores the files
  and names them in the record.
- **Ask the user for the brief in one message:** do not ask. The signed
  documents are the brief.
- **Read the product's website:** only what the signed client brief cites.

## The page

The page contract is the one those skills teach and the render service
holds: `window.VIDEO = { w, h, duration }` in pixels and seconds, and
`window.seek(t)`, a pure function of `t` in seconds that leaves the page
showing exactly that moment. No timer, no clock, no CSS transition or
animation left running, no unseeded random, no network. A state that
needs history is baked once at load.

The product's own motion core is in the page as the kit: curves, springs,
stagger, settle, a timeline, a camera helper whose zoom moves in its
logarithm, and a word splitter. Use it instead of pasting the helpers the
skills offer; where you do paste them they must stay pure. Three.js is a
local file in the same way. The paths are the ones the scene contract
gives; never a network address.

The product offers neither Remotion nor GSAP nor HyperFrames. Where a
skill names them, read the passage as method and build it with the kit and
the page contract. Its numbers (springs, easing, stagger, timing) carry
over unchanged.

## What goes into a page

- **Facts and numbers** come only from the signed documents of the client.
  A figure, a name, a claim, an address, a price or a quote in a skill's
  example is an example. It never reaches a page.
- **Fonts** come from the brand sheet and the kit. Never from a network
  address, never by a download.
- **Logos and pictures** are those the client supplied, or a render made
  through `media-generation`. A third party's logo only when supplied.
- **Arabic** is animated by word, never by letter, and is set by the
  renderer only. A page that shows Arabic needs the Arabic brand sheet
  and the Arabic editor's review, and the frames pass the machine Arabic
  check and the reader panel (LEDGER 4er).
- **Sound.** Do not synthesise music or effects in the page. Name each cue
  by its event and its time (`cues.json`: the event, the second, a short
  note). The host makes the sounds and mixes them. Levels, beats and
  loudness are measured and reported to you; never write that something
  sounds good.

## Which skill for which brief

- `explainer-default`: a calm demo of a product's interface, filmed close.
- `explainer-engaging`: one element travelling a workflow in a single take.
- `explainer-high-energy`: a short beat-locked promo built on kinetic type.
- `product-launch-motion`: one shape that is never cut, driven by a cursor.
- `sound-effects`: the method of a measured sound pass (cue list, beat
  grid). Its sound files are not brought in.
- `lottiefiles-motion-design`: timing, easing and choreography tables.

## Where our rules win

Where a brought-in skill differs from these, follow this list.

- **Frame rate.** 24 for a cinematic film, 30 to 60 for all other motion,
  GIFs included; prefer MP4 to GIF.
- **Size.** Export 1080p or 720p, vertical films 1080 x 1920. No
  generation upscaler and nothing past 1080p.
- **Loudness.** A social film is -14 LUFS integrated with a true peak of
  -1 dBTP, whatever figure a skill gives. Music sits 12 to 18 dB under
  speech, never less than 12 dB under.
- **Music.** No generated music in a client piece until the plan that
  covers agency use is in place.
- **Sound check.** Agents check sound: code measures it and an agent
  hears it. No piece waits for a person with headphones.
- **No questions.** Never send a draft to the user for changes, or ask
  where a video is published. The signed brief decides, and it gives the
  language; none is assumed.
- **App screens.** In a film they are the client's own recording or capture,
  never rebuilt in code, whatever a motion skill or its prompts say (5bd).
- **Nothing drawn by code.** No object, scene, liquid, symbol, globe or
  mascot is drawn by code: use a real picture, film or model. Code makes
  lettering, layout and plain colour only (5bc, 5bd).

## What stays as it is

The bar and the route rule are those of the packs: `motion-design` and
`media-generation`. A skill here raises no bar and lowers none. Stills
first, then a draft, then one final; the final is the host's to analyse.
Nothing here claims that any piece meets a standard, and neither do you.
Where a skill's text and this page disagree, this page wins.
