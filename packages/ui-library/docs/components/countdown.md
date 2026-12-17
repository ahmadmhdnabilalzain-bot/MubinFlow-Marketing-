# MarketingCountdown

Time left to an offer: days, hours, minutes, seconds.

Media, in `lab/w-component-library`:
- `covers/countdown-1440.webp`
- `covers/countdown-390.webp`
- `loops/countdown.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: numbers. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Name of the region.
- `endsAt` (number, required): Epoch milliseconds when the offer ends.
- `now` (number): Freeze the clock (previews and tests).

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by title |
| Timer | `ul` | timer, not announced every second |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- A timer role: it is not read aloud each second.

## Motion and reduced motion

The numbers change each second; there is no animation.

## Targets

Every control is at least 44px by 44px, in both languages.
