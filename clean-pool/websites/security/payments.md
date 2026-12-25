# Payment pages

The card never touches the client's site. Send the buyer to the payment
company's own page (Stripe Checkout and the like), made by server code.
- The price and the items come from the server's list, never from the page.
- The secret key stays on the server (`keys.md`).
- An order is paid only when the company's signed notice says so, or the
  server asks them; never because the buyer reached the "thank you" address.
- A notice may come twice: act once for each notice id.
- Card numbers typed anywhere else are refused (`personal-data.md`).
- A refund policy page in the client's own words.

Checking Stripe's notice, on the raw body, before reading it (their own
library does the same; prefer the library where the project has it):
```js
import { createHmac, timingSafeEqual } from 'node:crypto';
export function signed(raw, header, secret, now = Date.now() / 1000) {
  const parts = String(header).split(',').map((p) => p.split('='));
  const t = parts.find(([k]) => k === 't')?.[1];
  if (!t || Math.abs(now - Number(t)) > 300) return false;
  const want = Buffer.from(createHmac('sha256', secret)
    .update(`${t}.${raw}`).digest('hex'));
  return parts.some(([k, v]) => k === 'v1' && v.length === want.length
    && timingSafeEqual(Buffer.from(v), want));
}
```
Run here: right key passed; a changed body, a wrong key and a notice 301 s
old were refused. Not tried against Stripe itself: before launch, send a test
notice from the client's own dashboard in test mode.
