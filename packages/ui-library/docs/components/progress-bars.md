# MarketingProgressBars

Labelled bars from 0 to 100.

Media, in `lab/w-component-library`:
- `covers/progress-bars-1440.webp`
- `covers/progress-bars-390.webp`
- `loops/progress-bars.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: numbers. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `items` (MarketingMeter[], required): label, value (0 to 100).

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Bar | `div` | meter with min, max and value |
| Label | `p` | names the meter |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- Each bar is a meter with its value; the percent is also written as text.

## Motion and reduced motion

Bars grow over 900ms on load; with reduced motion they are full length at once.

## Targets

Every control is at least 44px by 44px, in both languages.
