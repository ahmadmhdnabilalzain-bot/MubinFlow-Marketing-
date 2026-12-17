# MarketingProductCards

Products with a price in dirhams and a sale badge.

Media, in `lab/w-component-library`:
- `covers/product-cards-1440.webp`
- `covers/product-cards-390.webp`
- `loops/product-cards.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cards. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingProduct[], required): name, price, was, badge, href, seed,
  wasLabel.
- `currency` (string): ISO code; default AED.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of cards |
| Price | `strong` | text with currency |
| Old price | `s` | struck text, read as Was |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The heading is the link and the whole card answers the click, but a screen
  reader finds one link per card.
- A struck price is read with the word Was before it.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
