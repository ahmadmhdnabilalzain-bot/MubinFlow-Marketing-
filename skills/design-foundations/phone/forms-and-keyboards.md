# Forms, keyboards and one-hand flows on a phone

Use when building or fixing a form, a booking or checkout flow, or a
sign-in on a phone, or when users abandon at a field.

Map: field rules from "Fields"; keyboards from "Keyboards"; errors from
"Errors"; flows from "Flows"; UAE fields from "UAE".

Verified: 2026-12-13

## Fields

- One column; label above the field, visible always (a placeholder is not
  a label). Every text input has a visible label above the input, short,
  in sentence case, with no colon [S54].
- Field height 48 px (44 minimum); font 16 px minimum, or iOS Safari
  zooms the page on focus [S65]; gap between fields 16 to 24 px.
- Hint text under the label, 14 px, colour at 4.5:1 [S11].
- Mark optional fields "optional" and keep required ones unmarked, or
  state the rule once above the form. [judgment]
- Fewer fields: Baymard found the average checkout had 11.3 form fields
  in 2024 and that most sites need only 8 [S61]. Delete every field not
  needed to complete the task.
- Autofill: use the right `autocomplete` token (`name`, `email`, `tel`,
  `street-address`, `postal-code`, `cc-number`, `one-time-code`) [S23].
- Use `<select>` only for more than 7 fixed options; for fewer, radio
  buttons. [judgment]

## Keyboards

Ask for the right keyboard with `type`, `inputmode` and `enterkeyhint`:

```html
<input type="tel" inputmode="tel" autocomplete="tel" enterkeyhint="next">
<input type="email" autocomplete="email" enterkeyhint="next">
<input inputmode="numeric" autocomplete="one-time-code" maxlength="6">
<input inputmode="decimal" autocomplete="off" enterkeyhint="done">
```

- `inputmode="numeric"` shows digits, `decimal` adds a separator
  [S22]; `enterkeyhint` labels the action key [S76].
- Do not use `type="number"` for phone numbers, card numbers or codes:
  spinners, scroll changes and lost leading zeros. Use `inputmode`.
- Built and run (390 px, touch emulation): a `type="tel"` field at 16 px
  and 48 px high, with `aria-describedby` pointing to its error text;
  console clean. The keyboard itself needs a handset.
- Never block paste in password, code or phone fields.
- Disable auto-capitalisation and spell-check on emails and codes
  (`autocapitalize="off"`, `spellcheck="false"`).
- Arabic input: do not force the field `direction`; use `dir="auto"` on
  free-text fields so Arabic and Latin both feel right. [judgment]

## Errors

- Validate inline when the user leaves a field, and explain how to fix it,
  next to the field [S42]. Baymard found 31 per cent of the sites in its
  benchmark had no inline validation [S62].
- Never rely on colour alone: icon plus text, red at 4.5:1 text contrast
  and a 3:1 border [S8].
- Keep what the user typed. On a failed submit, move focus to the first
  error and describe the count in a summary above the form [S42].
- Message formula: what is wrong plus what to do ("Enter a UAE mobile
  number, for example 050 123 4567"), never "Invalid input".

## Flows

- One decision per screen on a phone; a progress line (step 2 of 4).
- Primary button at the bottom on a fixed bar, 48 px, full width; the
  secondary action is a text link above it, not beside it.
- Keep the keyboard open between fields: the "next" key moves on; the
  last field's key submits.
- Save progress; never lose a form on back navigation.
- Offer wallet payment and phone sign-in before typing a card, where the
  business supports them.
- A WhatsApp or call button beats a long enquiry form for local services
  when the client answers fast. [judgment]

## UAE

- Phone: accept +971, any other country code and local formats; UAE
  mobile numbers start 05x; show a hint "050 123 4567"; store in one canonical
  form. Wrap displayed numbers in `dir="ltr"`.
- Emirates ID and address fields: ask only when the law or the service
  needs it; the address needs area, building and a map pin more than a
  postcode (the UAE has none in common use). [judgment]
- Names: one "Full name" field, in Arabic or Latin; do not force a
  first and last split.
- Two languages: the form switches direction with the page; keep the
  same fields and error codes in both.

## Read again (2026-12-14)

- `inputmode` is baseline since December 2021. Values: `none`, `text`
  (default), `decimal`, `numeric` (digits 0 to 9 only), `tel`,
  `search`, `email`, `url`. It only picks the keyboard and enforces no
  validity; to require a data type use the matching `<input>` type
  [S16002].
- WCAG 2.2 criterion 2.5.8 (AA): a pointer target measures 24 by 24
  CSS pixels, unless spacing leaves a 24 px circle around it free of
  other targets, or it is inline text or equivalent to another control
  [S16006]. Ours is higher: 44 px for anything tapped on a
  phone, 48 for the main action.

## Choosing

- Keyboard by field: `tel` for phone numbers; `numeric` for codes and
  card digits; `decimal` for an amount with a separator; `email` for
  addresses. Not `type="number"` for any identifier: spinners, scroll
  changes and lost leading zeros.
- Inline or on-submit errors: inline when the user leaves a field for
  anything with a known format; on submit plus a summary for a short
  form of three fields or fewer.
- Form or button: a call or WhatsApp button for a local service that
  answers fast; a form for a quote that needs details; both, with the
  button first, when the client wants calls.
- One page or steps: one page up to 7 fields; steps with a progress
  line from 8, one decision per screen. A first enquiry form asks 3 to 5
  fields unless each extra answer changes what happens next.
- Select, radio or text: radio buttons up to seven fixed options; a
  select above that; free text when the list cannot be complete.

Traps: a placeholder used as a label; auto-capitalised email; blocked
paste in a code field; a 14 px input that makes iOS zoom the page;
error text that vanishes when the keyboard opens.
