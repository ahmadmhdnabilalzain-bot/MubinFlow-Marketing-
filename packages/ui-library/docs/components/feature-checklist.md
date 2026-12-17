# MarketingFeatureChecklist

What is included, as a two-column list.

Media, in `lab/w-component-library`:
- `covers/feature-checklist-1440.webp`
- `covers/feature-checklist-390.webp`
- `loops/feature-checklist.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: features. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `eyebrow` (string): Small line above the heading.
- `items` (string[], required): One line each.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| List | `ul` | list |
| Tick | `svg` | decorative, hidden |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- A plain list; ticks are hidden.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
