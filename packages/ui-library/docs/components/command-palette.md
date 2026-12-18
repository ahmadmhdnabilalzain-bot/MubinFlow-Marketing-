# MarketingCommandPalette

A panel that filters a list of commands as the visitor types.

Media, in `lab/w-component-library`:
- `covers/command-palette-1440.webp`
- `covers/command-palette-390.webp`
- `loops/command-palette.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: nav. Wrap it in `MarketingProvider`.

## Props

- `label` (string, required): Name of the panel.
- `placeholder` (string, required): Hint inside the field.
- `groups` (MarketingCommandGroup[], required): heading and items of each group.
- `empty` (string, required): Said when nothing matches.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Panel | `section` | region named by its label |
| Field | `input type=search` | search box with a label |
| Status | `p` | count of matches, read aloud |
| Group | `ul` | list named by its heading |

## Keyboard

- Type to filter; Down moves from the field into the links and between them; Up
  goes back; Enter follows a link.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The number of matches, or the empty message, is announced as the visitor
  types.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
