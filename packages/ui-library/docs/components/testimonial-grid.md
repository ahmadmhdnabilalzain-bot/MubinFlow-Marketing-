# MarketingTestimonialGrid

Several short quotes in a grid.

Media, in `lab/w-component-library`:
- `covers/testimonial-grid-1440.webp`
- `covers/testimonial-grid-390.webp`
- `loops/testimonial-grid.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `items` (MarketingQuote[], required): quote, name, role.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Quote | `blockquote` | quotation |
| Card | `figure` | figure with a caption |
| Caption | `figcaption` | name and role |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- Each quote is a figure whose caption names the speaker.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
