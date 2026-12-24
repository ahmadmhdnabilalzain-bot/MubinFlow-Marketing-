# Vibrant Wellness (the interactive body)
## 1. What it is
https://vibrant.noomoagency.com/ is a studio-hosted build of a laboratory
testing company's event installation, not the company's own website. For
practitioners and event visitors: explore one body, open a test, scan a code
for a sample report. Seen live on 23 December 2026; written from our own
recordings of it.
## 2. Why it is the standard
One idea: the body is the site's map.
- One glass figure carries every level; the camera moves to the part.
- A hover lights the organ before anyone presses, so the answer is seen.
- Warm organs inside a cool glass shell on a slow moving sky.
## 3. The pictures
In the store, listed in `pictures.json`: `vibrant-wellness-1-visit.webp`,
`vibrant-wellness-2-motion.webp`, `vibrant-wellness-3-phone.webp`. Each
picture shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | walk, 3 | loader: soft disc, mark, pulsing rings |
| 2 | walk, 10 | glass head, headline letters still rising |
| 3 | walk, 120 | whole body, seven dots and the list of areas |
| 4 | take, 96 | hover "Gut": organs glow inside the body |
| 5-6 | take, 104 and 120 | gut close up, labels turning blue |
| 7 | take, 144 | patient case beside a film of the gut wall |
| 8 | take, 192 | test overview, sample report code |
| 9 | take, 288 | Longevity: one large cell, three labels |
| 10 | walk, 264 | the heart, one label |
| 11-16 | walk, 112 to 114 | pull back from head to body |
| 17-22 | walk, 196 to 200 | organs light, then the camera pushes in |
| 23-28 | take, 274 to 278 | double helix gives way to the cell |
| 29-34 | phone, 1 to 36 | loader, head, then body with dots |
## 4. What happens, second by second
- 0 to about 6 s: a soft blue disc on white, rings pulsing outwards.
- About 7 s: the glass figure forms from blobs in about 0.6 s; letters of
  the headline rise from a mask, four proof points slide in.
- The visitor must press "Start Experience"; this also turns sound on.
After that nothing scrolls; every change is a click:
1. The camera pulls back from the face to the hips; dots and list arrive.
2. A hovered row lights its organ inside the glass.
3. A press pushes the camera close; labels of tests appear.
4. A label opens a case card on the left, organs slide to the right.
5. Arrows step to the next area; the old organs break into grains.
6. Longevity: the camera passes into one large breathing cell.
The logo restarts the application, loader and all.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader | page load | 5 to 9 s | rings pulse | timed |
| Figure forms | load | about 0.6 s | blobs join | timed |
| Headline letters rise | load | about 1 s | from a mask | timed |
| Head to whole body | a press | 0.5 to 1 s | fast, eased | timed |
| Push into organs | a press | about 0.9 s | quick, settles | timed |
| Case card swaps in | a press | about 0.25 s | slide and fade | study |
| Next area | an arrow | about 0.5 s | break, re-form | study |
| Cell swings in | an arrow | about 0.5 s | from the right | timed |
| Heartbeat of organs | by itself | about 2 s | deepen, pale | study |
| Head follows pointer | pointer | soft lag | eased | not timed |
The push into the gut was 0.9 s in the walk (pictures 18 to 21); the study's
0.5 s came from another take. Easing curves were not measured.
## 6. Effects, and how each is made
Their code was not read; this is read from the pictures.
- **Glass body with warm organs.** A smooth figure shows the organs inside
  faintly, red and pink, with a thin bright rim. A see-through glass
  material over separate organ meshes; soft front light. Real 3D models in
  three.js.
- **Preview by light.** Hovering a row turns its organ solid before the
  click. Fade that mesh from faint to opaque, give it an inner glow.
- **Camera as navigation.** Each area has one fixed viewpoint; a press flies
  there with an eased move, so the body never leaves the screen. Real
  models with keyed camera positions.
- **Break and re-form.** Changing area, one system dissolves into grains as
  the next gathers. Particles sampled from each real model's surface.
- **Pinned labels.** White pills with a pulsing dot stick to a spot on the
  organ and turn blue on hover. HTML placed from the 3D point.
- **Films inside the card.** A round window on the organ opens into a short
  medical film as the card scrolls. Prepared film, made once.
## 7. Light, material, colour, type, layout
- Light: soft, from the front and above, no hard shadow.
- Material: clear glass skin, matte to satin organs; drifting bokeh discs.
- Colour: sky #b2c0f0 to #c6bbef, active pill #0572c0, title #252f41,
  warning badge #fc521f.
- Type: Plus Jakarta Sans, light white headline 80 px at 1920, phone 48 px;
  Ubuntu Mono 12 px capitals on toggle and sound.
- Layout: model centred always; list 18% wide at right; in a system view one
  bar at the foot; the case card covers the left 55%.
## 8. Pointer, sound, phone, load
- Pointer: two hair lines cross at it; the head turns after it. Drag does
  nothing to the figure.
- Sound: a quiet loop, on after "Start"; no switch on the phone. Not heard by
  a person.
- Phone (sheet 3): face fills the top, big button in thumb reach; the list
  becomes a bottom drawer; detail is a full sheet.
- Load: 62 requests, about 4.9 MB, 18 model files, 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Let one object be the site map: a visitor always knows where they are.
- Show the answer on hover, commit on press: choosing feels safe.
- Tell a short patient story before the list: it is read as a life, not a
  price list.
- Keep the background alive but slow: the object stays the hero.
Go further: keep a visible booking or contact button on every state; the
site has none.
Not ours:
- A start button that gates the content and switches on sound (B27, B30).
- No way to silence sound on the phone (B30).
- Twelve-pixel pale notes and long clinical text (B11).
- A plain gradient sky; ours is a made picture or film (B14).
