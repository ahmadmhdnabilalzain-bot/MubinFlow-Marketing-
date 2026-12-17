# MarketingPricingTiers

Plans side by side; each price is for a stated period.

Media, in `lab/w-component-library`:
- `covers/pricing-tiers-1440.webp`
- `covers/pricing-tiers-390.webp`
- `loops/pricing-tiers.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: pricing. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `plans` (MarketingPlan[], required): id, name, blurb, price, periodDays,
  features, cta, featured.
- `currency` (string): ISO code; default AED.
- `periodDays` (number): Days each price covers, unless a plan sets its own;
  omit to show no period.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Plan | `article` | article named by its plan |
| Price | `p` | text with currency |
| Badge | `p` | text, not colour alone |

## Keyboard

- Tab reaches each plan's button; Space or Enter activates it.
- Every control is at least 44px by 44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- Each plan is an article named by its heading.
- The period is read after the price, as text.
- Prices are formatted for the page language, Western digits.

## Motion and reduced motion

Colour changes only, over 150ms; with reduced motion they are instant.

## Targets

Every control is at least 44px by 44px, in both languages.
