# Sign-in pages

First ask if the site needs one. Booking and buying usually do not.
- Use the host's or a known provider's sign-in before writing one.
- If written: passwords are never stored, only a slow salted hash; 15
  characters or more without a second step, 8 with one; allow 64 and paste;
  no forced changes; refuse known leaked passwords (OWASP, NIST 800-63B).
- One answer for a wrong name and a wrong password, at sign-in and at reset.
- Slow repeated tries, by account as well as by address.
- A second step for anyone who can see other people's data.
- The session cookie: `__Host-session=<random>; Path=/; Secure; HttpOnly;
  SameSite=Lax`. New value at sign-in; removed on the server at sign-out;
  an end time.
- Every request that changes something checks `Origin` as forms do, and that
  this person may touch this record, not only that they are signed in.
- No sign-in page from the cache or an indexed address.

Hashing as run here (`scrypt`, from Node itself):
```js
const opts = { N: 2 ** 17, r: 8, p: 1, maxmem: 2 ** 28 };
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, opts);
// keep salt and hash; later, with the same salt:
const ok = timingSafeEqual(hash, scryptSync(typed, salt, 32, opts));
```
Seen: the right phrase matched, one letter short did not. The cookie line is
from MDN and was not tried over https here. A full sign-in flow, reset mail
and second step: not in the pool yet.
