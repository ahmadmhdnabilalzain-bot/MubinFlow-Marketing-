# ig-fetch

Our own downloader for the posts we study (LEDGER 4fa). It implements
ig-study's `PostSource` and `MediaFetcher`.

Credit: the method (profile page, then the posts-tab `api/graphql`
query paged by `end_cursor`, and the fields of a post: best picture,
best video, carousel children, cover) was learnt by reading
[Instaloader](https://github.com/instaloader/instaloader) 4.16.1
(MIT licence, Alexander Graf and contributors). No code of theirs is
copied; this is our own TypeScript. No GPL downloader was read or used.

- `instagramSource(opts)`: a public handle, signed out, paged to the
  end. `page()` returns `PostDetail` (ig-study's `Post` plus post
  address, cover, music, duration, size, location, hashtags, pinned).
  `pageResult()` returns a typed result: `ok`, `walled`, `gave-up` or
  `not-found`; `page()` throws `WalledError` carrying it.
- Pacing: one request per host per 3 s; on 429 or "please wait" the
  wait doubles up to 10 min, then it gives up with a reason.
- A sign-in wall, a check or a block is returned as `walled` with what
  was seen. It is never worked around: no log-in, no made-up account,
  no rotating address, no solving of a challenge.
- `storeFetcher(dir)`: files go to `<dir>/<handle>/<postId>/<n>.<ext>`
  with SHA-256 and a per-account `manifest.json`. A file with the
  recorded fingerprint is not fetched again; a cut-off download leaves
  no `.part` behind. `dir` must be outside git.
- Live adapters (`liveTransport`, `liveDownloader`) are off unless
  `enabled: true`. Tests use recorded responses written by hand.

Known limits: the response shape follows Instaloader 4.16.1's reading
of Instagram's mobile struct; Instagram changes it, and the music
fields (`clips_metadata`) are read as the public shape, not checked
live. Nothing here has made a live call.
