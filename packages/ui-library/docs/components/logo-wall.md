# MarketingLogoWall

Kinds of business served, as a quiet wall.

Media, in `lab/w-component-library`:
- `covers/logo-wall-1440.webp`
- `covers/logo-wall-390.webp`
- `loops/logo-wall.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Line above the wall.
- `names` (string[], required): Names or sectors.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its line |
| List | `ul` | list |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- A plain list under a visible label.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
