# MarketingFeatureGrid

Even grid of short features, each with an icon.

Media, in `lab/w-component-library`:
- `covers/feature-grid-1440.webp`
- `covers/feature-grid-390.webp`
- `loops/feature-grid.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: features. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `eyebrow` (string): Small line above the heading.
- `items` (MarketingFeature[], required): title, body, icon.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| List | `ul` | list of features |
| Item title | `h3` | heading level 3 |
| Icon | `svg` | decorative, hidden |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- The title is a heading, so heading navigation finds the block.
- Icons are hidden from assistive technology.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
