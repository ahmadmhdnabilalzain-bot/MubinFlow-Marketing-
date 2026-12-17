# MarketingCtaSplit

A dark panel: message on one side, picture on the other.

Media, in `lab/w-component-library`:
- `covers/cta-split-1440.webp`
- `covers/cta-split-390.webp`
- `loops/cta-split.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cta. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): The message.
- `lede` (string): One line.
- `actions` (MarketingAction[], required): One or two buttons.
- `artLabel` (string): Alt text of the picture.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| Picture | `svg` | decorative or image |
| Actions | `a` | links |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- The title is a heading, so heading navigation finds the block.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
