# MarketingCaseStudyCards

Case studies led by one number.

Media, in `lab/w-component-library`:
- `covers/case-study-cards-1440.webp`
- `covers/case-study-cards-390.webp`
- `loops/case-study-cards.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cards. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingCase[], required): title, result, summary, href, seed.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of cards |
| Result | `p` | text |
| Link | `a` | link named by the title |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The heading is the link and the whole card answers the click, but a screen
  reader finds one link per card.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
