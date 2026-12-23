# MarketingNewsletterForm

One email field, a button and a promise.

Media, in `lab/w-component-library`:
- `covers/newsletter-form-1440.webp`
- `covers/newsletter-form-390.webp`
- `loops/newsletter-form.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: forms. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `submitLabel` (string, required): Text of the button.
- `action` (string): Where the form posts without a handler.
- `onSubmit` ((data) => answer): Send the values; true or ok means arrived.
- `fieldLabel` (string, required): Label of the email field.
- `promise` (string, required): What the visitor can expect.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Form | `form` | form |
| Email | `input type=email` | ltr text box |
| Promise | `p` | plain text |

## Keyboard

- Tab moves between fields; Enter submits. Every control is at least 44px by
  44px.
- A 3px focus ring in the ink colour (accent in dark mode).

## Screen reader

- Every field has a visible label tied to it; required fields say so in words.
- The thank-you or try-again line is a status region, announced.

## Motion and reduced motion

Nothing moves.

## Targets

Every control is at least 44px by 44px, in both languages.
