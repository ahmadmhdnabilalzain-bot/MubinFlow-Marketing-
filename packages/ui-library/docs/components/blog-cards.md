# MarketingBlogCards

Articles: picture, date, title, a line, reading time.

Media, in `lab/w-component-library`:
- `covers/blog-cards-1440.webp`
- `covers/blog-cards-390.webp`
- `loops/blog-cards.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cards. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingPost[], required): title, excerpt, href, date (ISO),
  minutes, seed.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of cards |
| Date | `time` | time with a machine value |
| Link | `a` | link named by the title |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The heading is the link and the whole card answers the click, but a screen
  reader finds one link per card.
- Dates are written in the page language.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
