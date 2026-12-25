# Icons

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

One set a site, one colour, one stroke (B12). Take Tabler unless the client
asks for a softer look.

- **Tabler outline, stroke 1.5** (default): has the WhatsApp mark.
  `icons:icons@3.62.0`
- **Phosphor regular**: softer ends, for a gentler brand.
  `icons:core@2.1.1`

Pinned names: phone, WhatsApp, map pin, clock, arrow, menu, close, calendar,
globe, sound off, sound on, mail, bag. File names differ between the sets:
list the folder (`library.md`). Need another: add it to the pin's
`take` list from the same set.

Use: paste the SVG inline; colour comes from `currentColor`; 24 px; set
`stroke-width: 1.5` in CSS (Tabler; Phosphor is filled and needs no CSS). An
icon alone on a button gets an
`aria-label`, and 48 px of room. Recipe: `type.md`.

In Arabic, mirror arrows that show direction; never mirror a clock, a phone
or a brand mark. The WhatsApp mark belongs to its owner: use it only to open
a WhatsApp chat.

Looks cheap: two sets mixed; duotone or tinted squares; an icon on every
line of a list; 2 px strokes beside a light typeface.
