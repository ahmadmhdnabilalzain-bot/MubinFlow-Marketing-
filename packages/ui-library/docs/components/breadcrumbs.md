# MarketingBreadcrumbs

Where the visitor is, as an ordered list of links.

Media, in `lab/w-component-library`:
- `covers/breadcrumbs-1440.webp`
- `covers/breadcrumbs-390.webp`
- `loops/breadcrumbs.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `items` (MarketingLink[], required): From home to the current page.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Landmark | `nav` | navigation named Breadcrumb |
| List | `ol` | ordered list |
| Last item | `a` | aria-current=page |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- An ordered list inside a named navigation; the last item is the current page.
- Separators are drawn by CSS and not read.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
