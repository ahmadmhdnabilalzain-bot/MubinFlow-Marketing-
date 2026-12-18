# MarketingBeforeAfter

Wipe between two pictures with a slider.

Media, in `lab/w-component-library`:
- `covers/before-after-1440.webp`
- `covers/before-after-390.webp`
- `loops/before-after.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: gallery. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `beforeSeed` (number, required): Seed of the first picture.
- `afterSeed` (number, required): Seed of the second picture.
- `beforeLabel` (string, required): Alt text of the first.
- `afterLabel` (string, required): Alt text of the second.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Slider | `input type=range` | slider named Compare |
| Pictures | `svg` | images with alt text |

## Keyboard

- Tab reaches the slider; Left and Right arrows move it by one, Home and End to
  the ends.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The slider has a name and a value text.
- Both pictures are described, so nothing is lost if the slider cannot be used.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
