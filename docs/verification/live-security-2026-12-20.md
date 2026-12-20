# Live run: attacks on the way in

The real app, scripted sign-in, a made-up bakery.

- 12 code requests for one address, new caller each time
  - answer: 429, Retry-After 600
  - refused
- 14 wrong codes for one address, new caller each time
  - answer: last 429
  - refused
- 45 refreshes, a different written address each time
  - answer: last 429
  - refused
- GET /me with no sign-in
  - answer: 401
  - refused
- GET /orders with no sign-in
  - answer: 401
  - refused
- GET /auth/devices with no sign-in
  - answer: 401
  - refused
- a made-up bearer token
  - answer: 401
  - refused
- a kept file with no sign-in
  - answer: 401
  - refused
- the owner's page with no sign-in
  - answer: 404
  - refused
- a frame on the sign-in page
  - answer: frame-src 'none'
  - refused
- a frame of any host on a job page
  - answer: only the named host
  - refused
- finishing sign-up for another person's proved address
  - answer: email-not-proved, 0 clients made
  - refused
