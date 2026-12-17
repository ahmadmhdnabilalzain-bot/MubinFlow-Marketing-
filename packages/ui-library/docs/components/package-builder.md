# MarketingPackageBuilder

Tick the extras; the total updates.

Media, in `lab/w-component-library`:
- `covers/package-builder-1440.webp`
- `covers/package-builder-390.webp`
- `loops/package-builder.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: pricing. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `baseLabel` (string, required): Name of the base item.
- `base` (number, required): Base price.
- `addons` (MarketingAddon[], required): id, label, price.
- `cta` (MarketingAction, required): The button under the total.
- `currency` (string): ISO code; default AED.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Group | `fieldset` | group named by its legend |
| Option | `input type=checkbox` | checkbox with a label |
| Total | `output` | live value, announced politely |

## Keyboard

- Tab moves between boxes; Space ticks.
- Every control is at least 44px by 44px.

## Screen reader

- Each box is read with its label and price.
- The total is announced when it changes.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
