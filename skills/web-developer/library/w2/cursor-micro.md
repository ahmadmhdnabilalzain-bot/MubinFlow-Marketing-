# Cursor, hover and micro-interactions

Use when a design asks for a custom cursor, magnetic buttons, hover
reveals, press feedback or any small response to a pointer, and when
a touch or keyboard visitor must get the same page.

Decision rule: a micro-interaction earns its place by one of the four
jobs in [motion and micro-interaction design](../../frameworks/motion-design.md)
(cause and effect, orientation, feedback, attention). A custom cursor
is decoration unless it carries one of them; ship it on a showcase or
portfolio, not on a booking or checkout page. [judgment]

Verified: 2026-12-13. Both blocks were run in Chromium 158 with
Playwright (mouse, keyboard, a touch-emulated context), motion allowed
and reduced; no console error.

## Hover and press, the base layer

Default: a press state (`scale(0.97)` for 120 ms), a hover colour
only where hover exists, a visible focus ring that is not the
hover, and a reduced-motion rule that keeps the colour change and
drops the movement. Hover styles live inside
`(hover: hover) and (pointer: fine)` so a touch screen never gets a
stuck hover after a tap. [S615]

```css
.btn {
  --hover: #1b6b5a;
  transition: transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 160ms;
}
.btn:active { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) {
  .btn:hover { background-color: var(--hover); }
}
.btn:focus-visible { outline: 3px solid currentColor; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .btn { transition: background-color 160ms; }
  .btn:active { transform: none; }
}
```

Measured: hovering turned the button from `rgb(68, 68, 68)` to
`rgb(27, 107, 90)`; holding the mouse down gave
`matrix(0.97, 0, 0, 0.97, 0, 0)`; with reduce the press gave `none`
and the colour still changed; a touch-emulated context did not match
the hover query.

Timing: press 100 to 150 ms, colour 150 to 200 ms; faster feels
immediate, slower feels like lag. NN/g puts simple feedback at about
100 ms and large screen changes at 200 to 300 ms. [S629] Easing is a
strong ease-out. [S632]

Depart when: the control is a link in running text. Underline or
colour only; no scale, or the line reflows.

Trap: hover-only information (a price that appears on hover). Touch
and keyboard visitors never see it. Put it in the page, and let hover
only emphasise.

Trap: `transition: all`. It animates properties you did not mean to
(width on resize) and costs layout work. Name the properties. [S617]

## Custom cursor and magnetic buttons

Default: a small dot that follows the pointer with a short ease
(0.35 s), a magnetic pull of 0.3 of the offset on `data-magnet`
buttons that eases back on leave, all inside a check for a fine
pointer. The dot is `pointer-events: none` and the real cursor stays
visible (do not hide it): a custom cursor that replaces the real one
loses the text caret and the pointer hand.

```js
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function follow(el, seconds) {
  let x = 0, y = 0, tx = 0, ty = 0, last = null;
  const tick = (now) => {
    const k = seconds && !calm.matches
      ? 1 - Math.exp(-(now - last) / (seconds * 250)) : 1;
    last = now;
    x += (tx - x) * k;
    y += (ty - y) * k;
    const done = Math.abs(tx - x) + Math.abs(ty - y) < 0.1;
    if (done) { x = tx; y = ty; }
    el.style.translate = `${x}px ${y}px`;
    if (done) last = null;
    else requestAnimationFrame(tick);
  };
  return (nx, ny) => {
    tx = nx;
    ty = ny;
    if (last === null) {
      last = performance.now();
      requestAnimationFrame(tick);
    }
  };
}

if (fine.matches) {
  const dot = follow(document.querySelector('.cursor'), 0.35);
  addEventListener('pointermove', (e) => dot(e.clientX, e.clientY),
    { passive: true });
  document.querySelectorAll('[data-magnet]').forEach((b) => {
    const pull = follow(b, 0.4);
    b.addEventListener('pointermove', (e) => {
      if (calm.matches) return;
      const r = b.getBoundingClientRect();
      const now = b.style.translate.split(' ').map(parseFloat);
      const cx = r.left + r.width / 2 - (now[0] || 0);
      const cy = r.top + r.height / 2 - (now[1] || 0);
      pull((e.clientX - cx) * 0.3, (e.clientY - cy) * 0.3);
    });
    b.addEventListener('pointerleave', () => pull(0, 0));
  });
}
```

(Run again on 2026-12-24 in Chromium, without GSAP; the figures below
were read from that run.)

Measured: after moving the mouse to (600, 400) the dot's `translate` was
`600px 400px`. A pointer at (380, 230) over a 120 by
50 button centred at (360, 225) pulled the button by 6 and 1.5 px (0.3
of the 20 and 5 px offsets); on leave it returned to 0, 0. A
touch-emulated context did not match the fine-pointer query, so no
cursor code ran.

Rules:

- Only for `hover: hover` and `pointer: fine`. Touch gets none.
- Under reduced motion set the follow time to 0 (as above); the
  magnet pull is also movement, so drop it or cap it at 4 px.
  [judgment]
- Magnet radius: the button's own box. A pull from far away moves the
  target out from under the pointer and the click misses.
- Never put the custom cursor over a form field or a video control.
- Mix-blend-mode on a cursor over a 3D canvas forces a full-page
  composite each frame; check the frame rate with it on. [judgment]

Depart when the page is already heavy (a 3D scene at the frame
budget): drop the cursor first; it is the cheapest cut.

Trap: `pointermove` listeners that read layout (`getBoundingClientRect`
on every event, for many elements). The magnet code reads it only for
the hovered button; keep it that way.

## Micro-interactions that pay, by page type

- Booking or order form: press, loading and success states on the
  submit button (prevents a double submit), an inline message that
  names the fix, a polite live-region announcement.
- Menu or product card: image scale of 1.04 over 400 ms on hover only
  on fine pointers, with `overflow: hidden` on the frame.
- Navigation: underline draw on hover and on `:focus-visible`, the
  same style for both.
- Arabic pages: arrows and slide directions flip with `dir`; use
  logical properties (`inset-inline-start`) and test the hover reveal
  direction in RTL. See
  [scene fallbacks and RTL](../../frameworks/scene-fallbacks-and-rtl.md).

## Fits and does not fit

Fits: Press, hover and focus states everywhere; a custom cursor on showcase
  and portfolio pages with fine pointers.
Does not fit: A custom cursor on a booking, checkout or form page, on touch,
  or on a page at its frame budget; hover-only information.
Fallback when it does not fit: hover colour and press scale only. Name why
  this choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- A hover that reveals content on a phone: never reachable.
- A cursor that lags behind by a quarter second: it feels broken;
  keep the follow time at 0.2 to 0.4 s.
- A focus ring removed (`outline: none`) because it looked plain.
  Restyle it; never remove it.
- A press scale on a button inside a scaled parent: compounding.
