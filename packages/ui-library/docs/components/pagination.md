# MarketingPagination

Numbered pages with previous and next.

Media, in `lab/w-component-library`:
- `covers/pagination-1440.webp`
- `covers/pagination-390.webp`
- `loops/pagination.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `page` (number, required): The page now open (from 1).
- `pages` (number, required): How many pages there are.
- `hrefFor` ((n: number) => string, required): Link for a page number.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Landmark | `nav` | navigation named Pages |
| List | `ol` | ordered list |
| Current | `a` | aria-current=page |

## Keyboard

- Tab moves between links and buttons; Enter follows a link or presses a button.
- Every control is at least 44px by 44px.

## Screen reader

- Each number is read as Page N; arrows say Previous and Next.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
