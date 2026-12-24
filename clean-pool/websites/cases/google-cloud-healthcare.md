# Google Cloud healthcare demos
## 1. What it is
A cloud vendor's showcase of four small playable 3D demos for healthcare
organisations (made by Jam3, Site of the Day at Awwwards, December 2020); at
the end the visitor should press "Learn more". The site is now offline
(showcase.withgoogle.com/healthcare-security goes to google.com). Known from
films only: the Awwwards element videos of the security and biomedical
demos, recorded on 23 December 2026. The other two demos were never seen.
## 2. Why it is the standard
One idea: a service nobody can photograph becomes a small machine that the
visitor runs.
- A white toy world with one strong colour for each service.
- Progress is seen: a pale pipe fills with solid colour.
- One idea on screen at a time, with a great deal of empty white.
## 3. The pictures
In the store, listed in `pictures.json`:
`google-cloud-healthcare-1-visit.webp` and
`google-cloud-healthcare-2-motion.webp`. There is no phone film. The pictures
are cropped to the film window; the second is the second of our recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | 347 and 349 | the world: white towers, four colours; others fade |
| 3 | 250 | security demo opens: red title, one round arrow |
| 4-5 | 257 and 259 | step card: challenge, then solution, pipes full |
| 6 | 260 | the finished machine with tick marks |
| 7-8 | 240 and 342 | research demo: green title, then a step |
| 9 | 305 | summary card in the accent colour |
| 10-15 | 344 to 349 | change: clouds, towers, icons, then greying |
| 16-21 | 337 to 343 | change: choose a demo, the camera moves in |
| 22-27 | 253 to 259 | change: step on, pipes fill, card swaps |
## 4. What happens, second by second
- The world builds in about 2.5 s: clouds, stacks, icons, labels, headline.
- Then all but one demo grey out in turn, about 3 s each.
- A click picks a demo: the scene fades to near white in about 0.5 s.
- Intro: three-line headline left, the machine right, "Let's get solving".
- Steps: the view moves along the machine to numbered dots. A card slides
  in with the challenge; a button gives the solution; the pipe fills and
  the dot turns into a tick.
- Summary: one sentence, "Learn more", start over, other demos. A home
  button returns to the world through the same white fade.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| World builds | load | about 2.5 s | layer by layer | timed |
| Greying of demos | by itself | about 3 s each | soft fade | study |
| Headline leaves | arrow | about 0.3 s | slides off | timed |
| Step card rises | a dot | about 1 s | title, then body | timed |
| Card leaves right | next dot | 0.4 s | out | timed |
| Challenge to solution | a button | 0.2 s | in place | study |
| Pipes fill | solution | about 1 s | pale to full | timed |
| Camera pulls out | "Continue" | 0.5 s | eased | study |
| Camera along pipes | research | 0.8 s | travel | study |
| Fade between scenes | choice | about 0.5 s | to white | timed |
Frames come from films of the studio's own capture, so small times are rough.
## 6. Effects, and how each is made
Whether the models are live 3D or baked is not known.
- **White toy machine.** Matte white pipes, valves, gears and a DNA spiral
  with one accent colour. Model each machine as a real object, light softly
  from top left with contact shadows.
- **Fixed isometric camera.** The view pans and cuts between set positions;
  nothing swims. One orthographic-like camera in three.js with keyed stops.
- **Fill to show progress.** A pale pipe becomes full colour along its
  length. Animate a second material across the real pipe mesh.
- **Grey the rest.** The chosen demo keeps colour while the others pale.
  Fade their material towards white.
- **Cards at bottom right.** Rounded white cards rise with a shield or icon
  on top; text in HTML over the canvas.
- **Parts that turn.** On solving, gears and rings rotate for 1 to 2 s.
  Keyed animation on real parts.
## 7. Light, material, colour, type, layout
- Light: soft, from top left, gentle contact shadows.
- Material: matte plastic only; no metal, glass, fog or bloom.
- Colour: ground near white #ebebeb; accents red, green, blue, yellow, one
  per demo (read by eye).
- Type: a rounded geometric sans; headline 2 to 3 lines, first line in the
  accent colour; small grey body in cards; step label "01 - Challenge".
  Headline lines sit about 5.6% of the film width apart; px size unmeasured
  (the film is shown inside another page).
- Layout: words on the left half, cards docked bottom right, home button
  top right, much white.
## 8. Pointer, sound, phone, load
- Pointer: a button gains a thin outline in the accent colour.
- Sound: the films are silent; the live sound is unknown.
- Phone, weight, load time: unknown, the site is offline.
## 9. Take this, go further, not ours
Take this:
- Show an invisible service as a machine the visitor operates: doing is
  remembered more than reading.
- Challenge, then solution, three times: the sales argument gets a shape.
- Fill colour as the reward: every press visibly changes something.
- One colour per service: the visitor keeps track without thinking.
Go further: end on a contact form or a booking, not only "Learn more".
Not ours:
- Claims that the service automates compliance (B35).
- "Learn more" as the only call (B34).
- Small pale grey body text on white (B11).
- Machines drawn from code shapes; ours are real modelled objects (B14, B16).
