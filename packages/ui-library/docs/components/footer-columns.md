# MarketingFooterColumns

Brand note, link columns and the legal line.

Media, in `lab/w-component-library`:
- `covers/footer-columns-1440.webp`
- `covers/footer-columns-390.webp`
- `loops/footer-columns.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: footer. Wrap it in `MarketingProvider`.

## Props

- `brand` (MarketingLink, required): Name and home link.
- `blurb` (string, required): One line about the business.
- `columns` (MarketingFooterColumn[], required): heading, links.
- `legal` (string, required): Copyright or similar line.
- `legalLinks` (MarketingLink[]): Privacy, terms.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Landmark | `footer` | contentinfo |
| Column | `nav` | navigation named by its heading |
| Heading | `h2` | heading level 2 |

## Keyboard

- Tab moves through the links in order.
- Every control is at least 44px by 44px.

## Screen reader

- The footer is the page's contentinfo landmark; each column is a named
  navigation.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
