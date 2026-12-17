# MarketingTeamCards

People, with a drawn portrait in place of a photo.

Media, in `lab/w-component-library`:
- `covers/team-cards-1440.webp`
- `covers/team-cards-390.webp`
- `loops/team-cards.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: cards. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `items` (MarketingPerson[], required): name, role, bio, seed.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| List | `ul` | list of cards |
| Name | `h3` | heading level 3 |

## Keyboard

- Nothing beyond Tab: it holds no controls.

## Screen reader

- Portraits are decorative and hidden; the name and role are text.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
