# MarketingFooterMinimal

One row: brand, a few links, legal line.

Media, in `lab/w-component-library`:
- `covers/footer-minimal-1440.webp`
- `covers/footer-minimal-390.webp`
- `loops/footer-minimal.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: footer. Wrap it in `MarketingProvider`.

## Props

- `brand` (MarketingLink, required): Name and home link.
- `links` (MarketingLink[], required): A few pages.
- `legal` (string, required): Legal line.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Landmark | `footer` | contentinfo |
| Links | `nav` | navigation named Pages |

## Keyboard

- Tab moves through the links in order.
- Every control is at least 44px by 44px.

## Screen reader

- Contentinfo landmark with one navigation.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
