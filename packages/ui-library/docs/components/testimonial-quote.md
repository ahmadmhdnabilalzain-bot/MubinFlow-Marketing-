# MarketingTestimonialQuote

One large quote with the person beneath.

Media, in `lab/w-component-library`:
- `covers/testimonial-quote-1440.webp`
- `covers/testimonial-quote-390.webp`
- `loops/testimonial-quote.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `quote` (MarketingQuote, required): quote, name, role.
- `label` (string, required): Name of the region.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by label |
| Quote | `blockquote` | quotation |
| Caption | `figcaption` | name and role |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- A named region holding one figure.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
