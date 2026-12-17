# MarketingPricingTable

A comparison table: plans across, features down.

Media, in `lab/w-component-library`:
- `covers/pricing-table-1440.webp`
- `covers/pricing-table-390.webp`
- `loops/pricing-table.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: pricing. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `caption` (string, required): What the table shows (also its region name).
- `columns` (string[], required): Plan names.
- `rows` ({feature, values}[], required): Values are text or true/false.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Region | `div` | scrollable region, focusable |
| Table | `table` | table with a caption |
| Column heads | `th scope=col` | column headers |
| Row heads | `th scope=row` | row headers |

## Keyboard

- Tab focuses the scroll region so arrow keys scroll it on a narrow screen.

## Screen reader

- Real table markup: headers are tied to cells.
- A tick or dash is read as Included or Not included.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
