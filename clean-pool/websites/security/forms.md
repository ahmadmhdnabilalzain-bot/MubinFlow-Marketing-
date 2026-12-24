# Forms: abuse, spam, and checks on both sides

The code is in `forms-code.md`. Where our own form part fits, use it:
`packages/site-forms` (and `site-booking`, `site-shop`).

## In the browser (for the visitor, never for safety)
- `type`, `required`, `maxlength`, `autocomplete`, `inputmode`.
- One `role="alert"` line; mark bad fields `aria-invalid` and focus the
  first; keep what was typed; block a second send; say "Sending".
- A send that fails says so and gives the phone number. Never "thank you"
  unless the server said yes (B32).

## On the server (this is the check)
| Check | Answer |
|---|---|
| not `POST` / not the expected content type | 405 / 415 |
| `Origin` is not this site | 403 |
| body over 16 KB | cut the connection |
| more than 5 sends in 10 minutes from one address | 429 |
| hidden field filled, or stamp forged, under 3 s, over a day | 200, drop |
| a field missing, too long, wrong shape, no consent | 422, field names |

- Read only the listed fields. Ignore the rest.
- Strip line breaks from anything that goes into a mail header.
- Never put what was typed into HTML without escaping it; send mail as text.
- The server stamps the time and signs it. A time sent by the browser can be
  typed by anyone.
- Spam gets the same "ok" as a person, so a robot learns nothing.
- Log a reference and the reason, never the message or the person.
- The count here lives in one process. On serverless hosts use the host's
  own rate limit, or nginx: `limit_req_zone $binary_remote_addr
  zone=forms:1m rate=5r/m;` with `limit_req zone=forms burst=3 nodelay;` and
  `limit_req_status 429;`. It does not run beside `return` (seen: all 204).
- Still swamped: add a challenge such as Turnstile. Its token is checked on
  the server, lasts 5 minutes and works once (maker). Not tried here.

## How it is checked
Send, on your own build: a good post; a filled trap; a forged stamp; a
foreign `Origin`; six posts; a line break in the name. Then one real test on
the client's address, and see it arrive (R27).
