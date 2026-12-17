# MarketingPricingTiers

Plans side by side with a monthly or yearly switch.

Media, in `lab/w-component-library`:
- `covers/pricing-tiers-1440.webp`
- `covers/pricing-tiers-390.webp`
- `loops/pricing-tiers.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: pricing. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `plans` (MarketingPlan[], required): id, name, blurb, monthly, yearly,
  features, cta, featured.
- `currency` (string): ISO code; default AED.
- `yearlyFirst` (boolean): Start on yearly prices.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Switch | `div` | group of two toggle buttons |
| Plan | `article` | article named by its plan |
| Price | `p` | text with currency |
| Badge | `p` | text, not colour alone |
| Status | `p` | status, announces the period |

## Keyboard

- Tab reaches the switch then each plan's button; Space or Enter toggles.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The switch buttons report pressed or not.
- Changing the period is announced.
- Prices are formatted for the page language, Western digits.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
