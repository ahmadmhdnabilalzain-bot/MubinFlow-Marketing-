# MarketingLocationCards

Offices: address, hours, a phone link and a map link.

Media, in `lab/w-component-library`:
- `covers/location-cards-1440.webp`
- `covers/location-cards-390.webp`
- `loops/location-cards.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cards. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingPlace[], required): city, address, hours, phone, mapHref,
  mapLabel.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of cards |
| Address | `address` | contact information |
| Phone | `a` | link to tel:, read left to right |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- The address is named by the city.
- Phone numbers are read as digits, in order.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
