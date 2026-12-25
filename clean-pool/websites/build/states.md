# Building: hover, press, focus, loading, errors

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H9. States: hover, press, focus, loading, empty, error
```css
button,input{font:inherit;min-height:48px;padding:0 1.25rem}
button{background:var(--accent);color:var(--ground);border:0;
  transition:transform .18s,filter .18s}
@media (hover:hover){button:hover{filter:brightness(1.15);
  transform:translateY(-2px)}}
button:active{transform:translateY(1px);filter:brightness(.9)}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
button[aria-busy=true]{filter:saturate(.4);cursor:progress}
.error{color:var(--alert)}
@media (prefers-reduced-motion:reduce){button{transition:none}
  button:hover{transform:none}}
```
- Hover only on devices that hover; a phone learns it by press or sees it.
- Focus visible on keyboard, never removed.
- Loading: the button says "Sending" and keeps its size; block a second
  send; a spinner only after 1 s.
- Empty: say why and what to do ("No times are free today. Ring us").
- Error: beside the field, what to type, field `aria-invalid`, focus it,
  `role="alert"`; keep what was typed.
- Sent: say what happens next and when. Failed: say so and give the phone.
  Never pretend (B32).
Measured: focus ring 3 px, buttons 48 px, no sideways scroll. Look only:
wire it (H10) and show the sent and failed states.
