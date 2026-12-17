# MarketingTrustBadges

Short promises, each with an icon.

Media, in `lab/w-component-library`:
- `covers/trust-badges-1440.webp`
- `covers/trust-badges-390.webp`
- `loops/trust-badges.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: proof. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `items` (MarketingBadge[], required): icon, label, detail.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Section | `section` | region named by its heading |
| List | `ul` | list |
| Icon | `svg` | decorative, hidden |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- Icons are hidden; the label and detail carry the meaning.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
