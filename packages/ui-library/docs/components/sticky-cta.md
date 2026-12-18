# MarketingStickyCta

A bar that sticks to the foot of the screen.

Media, in `lab/w-component-library`:
- `covers/sticky-cta-1440.webp`
- `covers/sticky-cta-390.webp`
- `loops/sticky-cta.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cta. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Name of the region.
- `text` (string, required): One short line.
- `actions` (MarketingAction[], required): The main actions.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `aside` | complementary named by label |
| Actions | `a` | links |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- A named complementary region.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
