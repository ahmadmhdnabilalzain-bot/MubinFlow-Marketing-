# MarketingContactForm

Name, email, phone and message.

Media, in `lab/w-component-library`:
- `covers/contact-form-1440.webp`
- `covers/contact-form-390.webp`
- `loops/contact-form.mp4`

Languages: English and Arabic (right to left). Modes: light, dark.
Family: forms. Wrap it in `MarketingProvider`.

## Props

- `title` (string, required): Section heading.
- `lede` (string): Support line.
- `submitLabel` (string, required): Text of the button.
- `action` (string): Where the form posts without a handler.
- `onSubmit` ((data) => answer): Send the values; true or ok means arrived.
- `labels` (MarketingContactLabels, required): name, email, phone, message.

## Parts (semantic table)

| Part | Element | Role or name |
| --- | --- | --- |
| Form | `form` | form |
| Name | `input` | textbox, required |
| Email | `input type=email` | ltr text box |
| Phone | `input type=tel` | ltr text box |
| Message | `textarea` | multi-line text box |
| Status | `p` | status |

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
