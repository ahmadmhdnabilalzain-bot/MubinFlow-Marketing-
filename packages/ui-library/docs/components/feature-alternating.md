# MarketingFeatureAlternating

Rows of picture and text, swapping sides each row.

Media, in `lab/w-component-library`:
- `covers/feature-alternating-1440.webp`
- `covers/feature-alternating-390.webp`
- `loops/feature-alternating.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: features. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `eyebrow` (string): Small line above the heading.
- `items` (MarketingStory[], required): title, body, art, artLabel.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| Row | `li` | list item |
| Row title | `h3` | heading level 3 |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- Text always follows the picture in the source, so the swap is visual only.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
