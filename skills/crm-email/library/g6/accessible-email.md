# Accessible email: readable, operable, in any client

Verified: 2026-12-13

Accessibility in email is mostly structure, contrast, size and text
alternatives. Screen readers and Arabic text-to-speech read what the
HTML says, in source order.

## When to use, and when not

Use on every template and every one-off send. It is a quality check,
not a legal claim: never write that an email "complies" with a
standard; say which checks were run.

## Numbers that decide

- Text contrast at least 4.5 to 1; large text (about 24 px, or 19 px
  bold) at least 3 to 1 [S6106].
- Tap targets 44 by 44 CSS px or more, 48 px high for the main button; a
  link inside a running sentence is exempt. WCAG AA asks less [S6107].
- Body text 16 px or more; line height about 1.5. [judgment]
- `lang` set on the page; `role="presentation"` on layout tables,
  supported in most clients but not Windows Mail [S6104].

## Rules: rule, start, depart, trap

1. **Alt text says what the image does.** Start: informative image,
   a short phrase of the content; decorative image, `alt=""`. Depart:
   a product image in a feed: name and key fact. Trap: alt text that
   repeats "image of".
2. **One heading order, real text.** Start: the first heading is the
   email's point, in source order that matches the visual order. Trap:
   an RTL layout whose source order runs left to right.
3. **Links say where they go.** Start: "Book your table for Friday",
   not "Click here". Trap: five links all named "Read more".
4. **Colour is never the only signal.** Start: an underline on links,
   a label beside a status colour. Trap: red and green for stock.
5. **Layout tables get `role="presentation"`.** Trap: a screen reader
   announcing "table with 14 rows" for a header.
6. **Dark mode is tested.** Clients invert colours in three ways;
   only some honour a dark-mode media query [S6104]. Start: a logo
   with a transparent background and a light outline. Trap: a black
   logo that vanishes on a dark background.
7. **Plain-text part exists and reads in order.** Start: generate it
   from the HTML and read it aloud once.

## Run here

`scripts/email-check.mjs` flags a missing `lang`, a missing `alt`, a
missing `role="presentation"` on layout tables, Arabic text with no
`dir`, and links named "click here". It checks structure only; it
cannot judge contrast or whether alt text is useful.

## Choosing

- **Heavy design with text in images** fits nothing that must be
  read by everyone; use it only for a decorative hero with the same
  words in live text.
- **Live text with a simple hero image** fits almost every send; not
  a brief that insists on a special typeface in the image: then the
  words go in the alt text and the preheader.
- **Image-only coupon** fits no send; a code in live text is
  accessible, copyable and visible with images off.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Contrast figures noted for text and button; alt text read by the
automated checks; reading order checked; plain-text part present; dark mode
looked at in two clients; no compliance claim.
