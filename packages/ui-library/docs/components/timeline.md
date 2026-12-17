# MarketingTimeline

Events in order down a line.

Media, in `lab/w-component-library`:
- `covers/timeline-1440.webp`
- `covers/timeline-390.webp`
- `loops/timeline.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: flow. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingMilestone[], required): when, title, body.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ol` | ordered list |
| Item title | `h3` | heading level 3 |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- An ordered list, so the order is announced.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
