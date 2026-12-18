# MarketingStatsCounter

Big numbers that count up when first seen.

Media, in `lab/w-component-library`:
- `covers/stats-counter-1440.webp`
- `covers/stats-counter-390.webp`
- `loops/stats-counter.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: numbers. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `items` (MarketingStat[], required): value, suffix, label, icon.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `dl` | description list |
| Label | `dt` | term |
| Number | `dd` | value; the final number is also in text for readers |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- The counting digits are hidden; the final number is always in the page text.

## Motion and reduced motion

Counts up over 1.2s once in view; with reduced motion or no script the final
number shows at once.

## Targets

Every control is at least 44px by 44px, in both languages.
