# Scripts, styles and embeds from elsewhere

Each one can read the page and what is typed in it.
- Keep fonts and scripts in the site's own folder. That is the first answer.
- If one must come from elsewhere, pin it:
```html
<script src="https://vendor.example/lib.js"
  integrity="sha384-<hash>" crossorigin="anonymous"></script>
```
  Make the hash: `openssl dgst -sha384 -binary lib.js | openssl base64 -A`.
  The vendor must send CORS headers. Seen: the right file ran; the same
  address with a changed file did not.
- Payment and challenge scripts (`js.stripe.com`,
  `challenges.cloudflare.com`) change under one address and are loaded unpinned
  from the maker only, on the pages that need them. A measuring tag (Google's
  and the like) also cannot be pinned: it loads only after a yes (`cookies.md`).
- A tag manager lets whoever holds it add any script without the site
  changing (OWASP). Use one only if the client asks, on their account, and say
  who can publish in it.
- An embed (map, video): `<iframe sandbox="allow-scripts allow-same-origin"
  referrerpolicy="strict-origin-when-cross-origin" loading="lazy">`, or a
  picture that loads it on press. Add its origin to `frame-src`. The sandbox
  value differs by vendor. The embed line was not run: try it first.
- Keep a list of every outside origin and why; the privacy page names them.
