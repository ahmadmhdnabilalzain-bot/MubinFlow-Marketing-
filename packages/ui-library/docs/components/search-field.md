# MarketingSearchField

A search form with one field, a button and quick links.

Media, in `lab/w-component-library`:
- `covers/search-field-1440.webp`
- `covers/search-field-390.webp`
- `loops/search-field.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Name of the search for readers.
- `placeholder` (string, required): Hint inside the field.
- `submitLabel` (string, required): Text of the button.
- `action` (string): Where the form is sent.
- `suggestionsLabel` (string): Name of the quick links.
- `suggestions` (MarketingMenuItem[]): label, href, note, icon.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Form | `form` | search landmark |
| Field | `input type=search` | search box with a label |
| Button | `button` | submit button |
| Quick links | `nav > ul` | list of links |

## Keyboard

- Tab moves to the field, the button and the quick links; Enter submits.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The form is a search landmark; the field has a label that is read although it
  is not drawn.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
