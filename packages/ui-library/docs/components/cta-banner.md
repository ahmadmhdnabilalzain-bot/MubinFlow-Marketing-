# MarketingCtaBanner

A full-width accent band with one message.

Media, in `lab/w-component-library`:
- `covers/cta-banner-1440.webp`
- `covers/cta-banner-390.webp`
- `loops/cta-banner.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cta. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): The message.
- `lede` (string): One line.
- `actions` (MarketingAction[], required): One or two buttons.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `section` | region named by its heading |
| Title | `h2` | heading level 2 |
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
