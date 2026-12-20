# The Start button and where the app is served

The Start button for MubinFlow - Marketing on the main site (mubinflow.ae)
opens the client app. It is a plain link. No script is needed.

## The link

| Language | Link |
| --- | --- |
| Arabic | `https://mubinflow.ae/marketing/start?lang=ar` |
| English | `https://mubinflow.ae/marketing/start?lang=en` |

Use the language of the page the button sits on. `lang` is optional:
without it the app uses the visitor's saved language, then English.

What `/marketing/start` does:

- Signed in as a client: goes to `/marketing/client`.
- Signed out: goes to `/marketing/sign-up?next=%2Fclient&lang=ar|en`.
- `next` may name another place inside the app (a path starting with one
  `/`); anything else is replaced by `/client`.
- No payment step is on this path (payment is parked).

## Host and CDN routing rule

The app is served at the same origin as the main site, under `/marketing`.

- Route every request whose path is `/marketing` or starts with
  `/marketing/` to this app. Send all methods, keep the path as it is
  (do not strip `/marketing`), and pass the `Host`, `Cookie`,
  `Accept-Language` and `X-Forwarded-*` headers.
- Do not cache responses from `/marketing/*`: the app already sends
  `Cache-Control: private, no-store`. The only files that may be cached
  are `/marketing/_next/static/*` (they carry a content hash).
- Run the app with `MARKETING_BASE_PATH=/marketing` (the default).
- Serve `/marketing/sw.js` and `/marketing/manifest.webmanifest` from
  the app too. The service worker's scope is `/marketing/`. Do not
  override the app's `Content-Security-Policy` header.
- Everything else on mubinflow.ae stays with the main site.

## Install on a phone (PWA)

The app has a web manifest (`/marketing/manifest.webmanifest`, names in
English and Arabic) and, in production only, a service worker that
shows an offline page and caches static files. It never stores pages,
API answers or personal data.
