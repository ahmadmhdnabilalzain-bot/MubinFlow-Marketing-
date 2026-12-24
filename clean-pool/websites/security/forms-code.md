# Forms: the server checks, as run here

Node, no packages. `judge` returns the status; the caller stores or mails
only when `data` is present, and answers `{ok}` for 200.
```js
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';

export const LIMIT = 16 * 1024;
const mac = (secret, s) => createHmac('sha256', secret).update(s).digest('hex');
export const same = (a, b) => a.length === b.length
  && timingSafeEqual(Buffer.from(a), Buffer.from(b));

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
  email: { max: 254, need: true, re: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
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
  return { data, errors };
}

/** One decision for one post. Never says why a post looked like spam. */
export function judge({ method, type, origin, site, ip, body, secret },
  now = Date.now()) {
  if (method !== 'POST') return { status: 405 };
  if (!type?.startsWith('application/x-www-form-urlencoded')) {
    return { status: 415 };
  }
  if (origin !== site) return { status: 403 };
  if (tooMany(ip, now)) return { status: 429 };
  const took = age(secret, body.stamp, now);
  if (body.website || took === null || took < 3000 || took > 86400000) {
    return { status: 200, spam: true };
  }
  const { data, errors } = validate(body);
  if (body.consent !== 'on') errors.consent = 'needed';
  return Object.keys(errors).length ? { status: 422, errors }
    : { status: 200, data, ref: randomUUID().slice(0, 8) };
}
```
Give `secret` from an environment variable, 32 random characters or more.
Put `stamp(secret)` in a hidden field named `stamp` when the page is served.
A page served as a plain file cannot be stamped: the form service or the
server must then limit by rate and by the hidden trap field `website`.
