# Forms: the server checks, as run here

Node, no packages. `judge` returns the status; the caller stores or mails
only when `data` is present, and answers `{ok}` for 200.
```js
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';

export const LIMIT = 16 * 1024;
const mac = (secret, s) => createHmac('sha256', secret).update(s).digest('hex');
export function same(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The server stamps the form, so the sender cannot forge its age. */
export const stamp = (secret, now = Date.now()) =>
  `${now}.${mac(secret, String(now))}`;
export function age(secret, token, now = Date.now()) {
  const [at, sig = ''] = String(token).split('.');
  return same(sig, mac(secret, at)) ? now - Number(at) : null;
}

const hits = new Map();
/** At most `max` sends per address in `windowMs`. One process only. */
export function tooMany(ip, now = Date.now(), max = 5, windowMs = 600000) {
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > max;
}

const RULES = {
  name: { min: 2, max: 80, need: true },
  email: { max: 254, re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { max: 20, re: /^\+?[0-9 ()-]{7,20}$/ },
  message: { max: 2000, need: false },
};
/** Only the listed fields, trimmed; a line break never reaches a header. */
export function validate(body) {
  const data = {}, errors = {};
  for (const [k, r] of Object.entries(RULES)) {
    let v = String(body[k] ?? '').trim();
    if (k !== 'message') v = v.replace(/[\r\n]+/g, ' ');
    if (!v && r.need) errors[k] = 'needed';
    else if (v && (v.length < (r.min ?? 0) || v.length > r.max
      || (r.re && !r.re.test(v)))) errors[k] = 'not right';
    data[k] = v;
  }
  if (!data.email && !data.phone) errors.email = 'needed';
  return { data, errors };
}

/** One decision for one post. Never says why a post looked like spam. */
export function judge({ method, type, origin, site, ip, body, secret,
  stamped = true }, now = Date.now()) {
  if (method !== 'POST') return { status: 405 };
  if (!/^(application\/x-www-form-urlencoded|multipart\/form-data)/
    .test(type ?? '')) {
    return { status: 415 };
  }
  if (origin !== site) return { status: 403 };
  if (tooMany(ip, now)) return { status: 429 };
  const took = stamped ? age(secret, body.stamp, now) : undefined;
  if (body.website || took === null) return { status: 200, spam: true };
  // a real person can be this fast or this late: say so, never drop
  if (took < 3000 || took > 86400000) return { status: 409 };
  const { data, errors } = validate(body);
  if (body.consent !== 'on') errors.consent = 'needed';
  return Object.keys(errors).length ? { status: 422, errors }
    : { status: 200, data, ref: randomUUID().slice(0, 8) };
}
```
`secret` comes from an environment variable, 32 random characters or more.

## Which way the page is served (settle this first)
- The same Node server serves the page: replace a mark in the hidden `stamp`
  field with `stamp(secret)` on each serve, and keep `stamped` true.
- Apache or a static host serves the page as a file: it cannot stamp it. Send
  no `stamp` field and pass `stamped: false`. A mark left in the file would
  be read as forged and every real enquiry dropped.
- The host runs no code at all: use a form service on the client's account.

On 409 the page says "Please press Send again" and keeps what was typed; on a
stale stamp it reloads first. The body limit is `LIMIT` for a text form and
the file limit plus `LIMIT` for a form with a file (`uploads.md`).
