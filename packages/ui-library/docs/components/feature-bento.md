# MarketingFeatureBento

A bento: one wide lead feature and others around it.

Media, in `lab/w-component-library`:
- `covers/feature-bento-1440.webp`
- `covers/feature-bento-390.webp`
- `loops/feature-bento.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: features. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `eyebrow` (string): Small line above the heading.
- `items` (MarketingFeature[], required): The first one leads.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| List | `ul` | list of features |
| Lead picture | `svg` | decorative, hidden |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- The title is a heading, so heading navigation finds the block.
- Reading order is source order, the same on every screen size.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
