# Rich sites: keyboard, screen readers and reduced motion for 3D

Use when a page has a canvas a visitor can act on (rotate, pick a part, choose a
colour), an autoplaying scene, or scroll-driven motion. It extends [accessible
design](../../frameworks/accessible-design.md) and [accessibility
AA](../../frameworks/accessibility-aa.md) (the general checks) and the
reduced-motion list in [scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md); it adds the rules that
are specific to a canvas.

Decision rule: a canvas is a picture, never a control. Every action the
canvas offers exists as an HTML control that works by keyboard, has a
name and announces its result; the canvas only shows the result. A
scene that moves by itself for more than five seconds has a pause
button. Under reduced motion nothing eases, drifts or spins unless the
visitor asked for that very move.

Verified: 2026-12-13. Built and run here: a configurator page (three
radios, two rotate buttons, a price line, a canvas) driven by
keyboard in Playwright and Chromium with reduced motion off and on, the
accessibility tree read with `ariaSnapshot`, and Lighthouse's
accessibility audits. No screen reader was run here (none on this
machine) and no real device was used. These checks do not show
conformance with WCAG, and this pack never claims it.

## 1. Name the canvas for what it is

- Decorative scene (a hero backdrop, a menu dish that the text already
  names): `aria-hidden="true"` on the canvas; the text carries the
  meaning. Built on the menu page: the tree held the heading, the
  live status and the list, no canvas.
- Informative scene (a product preview): `role="img"` and an
  `aria-label` that says the current state, rewritten when the state
  changes. [S839] Built: after choosing Teal the tree read `img "Bike
  preview, colour Teal"`.
- A longer description (wheel size, finish, parts) goes in a visible
  paragraph or a list; link it with `aria-describedby`. Do not put a
  paragraph in an `aria-label`.

Decision rule: label what a sighted visitor learns from the picture,
in one sentence. Trap: `aria-label="3D model"` which names nothing;
or a canvas with `tabindex="0"` and no role.

## 2. Controls are HTML

```html
<fieldset><legend>Colour</legend>
  <label><input type="radio" name="col" value="Teal|#1f8a8a|150">
    Teal, AED 150</label> ...
</fieldset>
<button type="button" id="r">Rotate right</button>
<p>Total: <output id="price" role="status">AED 4,200</output></p>
```

Built: Tab reached the two rotate buttons, then the colour group; the
right arrow moved to the next colour and checked it (native radio
behaviour, no script); the canvas colour, its label and the price
changed together; the price line was read as a status. The tree listed
a group named Colour with three radios and the status.

Rules:
1. Keyboard reaches and works every control. [S838]
2. Orbit by dragging needs a single-pointer alternative: rotate
   buttons or sliders. A drag-only gesture fails 2.5.7. [S850]
3. Targets at least 44 CSS pixels in the pack's own rule; the minimum
   the standard sets is 24 by 24. [S851]
4. Focus is visible (`:focus-visible` outline of 3 px) and never
   trapped inside a canvas; Tab leaves it.
5. A change a visitor makes with a control is announced once: one
   `role="status"` element, polite, text replaced on change, never
   written every frame.

Default: native controls (radio group, button, select, range input) with
the browser's own keyboard behaviour; a custom widget needs a reason and
a test. Depart: a game-like experience where dragging is the point may keep
drag, as long as the same result has a button path. Trap: a custom
keyboard handler on the canvas (`keydown` on `<canvas tabindex=0>`)
that captures arrows the page needs for scrolling.

## 3. Toggle buttons: the label does not change

The pause control is a toggle. Either keep the label fixed and set
`aria-pressed`, or change the label and leave `aria-pressed` off; never
both, because the state is then announced twice and wrongly. [S840]
Built first version did both (label "Pause animation" and
`aria-pressed`, with the label changed on click); the fix was one
mechanism: the label changes ("Pause animation", "Play animation")
and no `aria-pressed`. Built result: Enter on the button gave 0
frames over 600 ms; Enter again gave 39 frames over 600 ms.

Rule: any motion that starts by itself and lasts over five seconds has
a pause, stop or hide control, reachable by keyboard before the
motion region ends. [S835] Looping video is covered too: a visible
button, or the loop stops after five seconds. Trap: the control placed
below the long page, after a hundred tab stops.

## 4. Reduced motion

`prefers-reduced-motion: reduce` means the visitor asked for less
motion. [S817] Read it in CSS and in script (`matchMedia`) and decide
once at load, and again on its `change` event.

Built (same configurator, one key press on "Rotate right"): without the
preference the model eased towards 30 degrees (0.256, 0.309, 0.352
radians in the first three frames, 0.522 at rest); with it, 0.524
(30 degrees) in the first frame and nothing after. The hero tier
([loading order](loading-order.md)) went to the poster rung.

Rules:
1. Reduced motion removes autoplay camera moves, parallax, scroll
   scenes and spins; the poster or a still pose stays.
2. Motion the visitor starts and controls (rotate by a button) may
   stay, as a jump or a short step; motion that animates for its own
   sake after an interaction can be switched off. [S837]
3. Transitions drop to instant (`transition: none`); cross-fades
   included.
4. Do not flash more than three times in one second, bloom pulses and
   strobing light included. [S836] Check any post-processing that
   pulses with the beat or the camera.
5. Offer an in-page "reduce motion" switch for a visitor whose system
   setting is off but who is sensitive on this site; store it in a
   cookie or `localStorage` wrapped in `try`. [judgment]

Trap: reading the preference only at load; a visitor who changes the
setting mid-visit still gets the old behaviour. Listen for `change`.

## 5. Screen readers and live updates

- One landmark `main`, one `h1`, headings in order; the scene sits
  inside `main`.
- The poster has an `alt` ([search](search-visibility.md),
  section 5); the live canvas replaces it by `role="img"` with a label,
  not by a second image name.
- Announce results, not frames: "Showing Knafeh" (menu), "Colour Teal,
  total AED 4,350" (configurator). Built: the menu page's status line
  changed on click and on Back; the tree showed `status: Showing Lamb
  kofta`.
- Arabic page: `lang="ar" dir="rtl"`; names that stay in English or
  numbers inside Arabic text get `lang="en"` spans where a reader needs
  the voice to switch. [judgment]
- Loading a heavy scene: a `role="status"` line "Loading 3D view" only if
  it takes over two seconds; remove when done. Not a spinner alone.

## 6. Contrast over a scene

Text on a moving canvas fails contrast on some frames. Put text on a
solid or gradient scrim sized to hold the ratio at the worst frame
([S270]); render the worst frame and measure. Built: Lighthouse failed
the colour contrast audit for default blue links on the dark page; with
a pale link colour the accessibility score went from 95 to 100. The
number is only that audit; it is not a conformance claim.

## 7. How to check (and what to write)

1. Keyboard only: unplug the mouse; do every action. Done when the
   buying path completes with Tab, Enter, Space and arrows.
2. Read the accessibility tree: Playwright `ariaSnapshot` on `main`
   for each state; confirm names, groups and status.
3. Emulate `reducedMotion: 'reduce'` and screenshot or sample the
   model; confirm no easing and the poster rung.
4. Lighthouse accessibility audits and an axe run on each template; fix
   what they list (axe-core is MPL-2.0; see [repos](../../repos-w4.md)).
5. A screen reader pass on a real device (VoiceOver, TalkBack, NVDA)
   where one is available; no step waits for a person. Here none was run,
   so write "not run" in the `qa-report`.
6. List what was checked; never write that the site meets WCAG.

## Fits and does not fit

- **`aria-hidden` canvas** fits a decorative hero; **`role="img"` with a
  live label** fits a product preview; a **canvas with focusable parts**
  (`@react-three/a11y`) fits only a scene whose objects are the controls,
  and still needs HTML buttons beside it.
- **Jump under reduced motion** fits a configurator; **stills** fit a
  scroll story; neither fits a user-started rotation that is the point.
- **Label-changing pause button** against **fixed label with
  `aria-pressed`**: either fits; mixing them fits nothing.

## Failure modes

- A canvas used as the only control.
- A drag-only orbit.
- Toggle with both a label change and `aria-pressed`.
- Motion that ignores the setting or reads it once.
- A status region updated every frame.
- White text on a moving scene with no scrim.

## Related

[Accessible design](../../frameworks/accessible-design.md),
[accessibility AA](../../frameworks/accessibility-aa.md),
[scene fallbacks](../../frameworks/scene-fallbacks-and-rtl.md),
[search visibility](search-visibility.md),
[field measurement](field-measurement.md).
