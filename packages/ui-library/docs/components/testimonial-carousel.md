# MarketingTestimonialCarousel

Quotes one at a time, moved by hand.

Media, in `lab/w-component-library`:
- `covers/testimonial-carousel-1440.webp`
- `covers/testimonial-carousel-390.webp`
- `loops/testimonial-carousel.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Name of the carousel.
- `items` (MarketingQuote[], required): quote, name, role.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Carousel | `section` | carousel (aria-roledescription) |
| Slide | `div` | group, slide N of M |
| Buttons | `button` | Previous and Next |

## Keyboard

- Tab reaches Previous and Next; Enter or Space moves.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- Each slide is announced as Slide N of M.
- Changes are announced politely.
- Nothing advances by itself, so there is nothing to pause.

## Motion and reduced motion

Slides swap with no animation, so reduced motion needs no change.

## Targets

Every control is at least 44px by 44px, in both languages.
