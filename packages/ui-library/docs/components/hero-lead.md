# MarketingHeroLead

Headline beside a one-field sign-up form.

Media, in `lab/w-component-library`:
- `covers/hero-lead-1440.webp`
- `covers/hero-lead-390.webp`
- `loops/hero-lead.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: hero. Wrap it in `MarketingProvider`.

## Props

- `eyebrow` (string): Small line above the title.
- `title` (string, required): The page's main heading (h1).
- `lede` (string): One or two sentences of support.
- `actions` (MarketingAction[]): Up to two buttons: label, href, variant.
- `note` (string): Small print beneath the buttons.
- `formLabel` (string, required): Accessible name of the form.
- `fieldLabel` (string, required): Visible label of the email field.
- `submitLabel` (string, required): Text of the button.
- `action` (string): Where the form posts when no handler is given.
- `onSubmit` ((email: string) => void): Handle the email in the page.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Form | `form` | form named by its label |
| Email | `input type=email` | textbox with a visible label |
| Status | `p` | status, announced politely |

## Keyboard

- Tab reaches the field then the button; Enter submits.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- The email field has a visible label and is marked required for assistive
  technology.
- The thank-you line is a status region, announced when it appears.

## Motion and reduced motion

The text rises 12px and fades in over 400ms; with reduced motion it simply
appears.

## Targets

Every control is at least 44px by 44px, in both languages.
