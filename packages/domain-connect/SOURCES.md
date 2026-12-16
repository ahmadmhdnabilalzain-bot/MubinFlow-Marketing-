# Sources and what was not read

Read on 16 Dec 2026:

- Domain Connect specification, "Domain Connect Spec Draft"
  (github.com/Domain-Connect/spec, file `Domain Connect Spec Draft.adoc`):
  discovery by the `_domainconnect` TXT record, the `/v2/{domain}/settings`
  document, the synchronous apply URL and its `state`, `redirect_uri` and
  `host` parameters, the error values, the template format.
- Cloudflare, "API token template URLs" (developers.cloudflare.com,
  fundamentals/api/how-to/account-owned-token-template): the user-token
  link and the `permissionGroupKeys` parameter (`dns`, `edit`).
- Live answers from GoDaddy, Cloudflare and IONOS: all three publish
  Domain Connect settings, and all three answered "not found" for our
  template, because it is not onboarded.

Not re-read, written from knowledge and to be checked before first use:

- GoDaddy's delegate-access page wording (`route.ts`, `delegate`).
- That IONOS and Namecheap have no delegate invite we can use: they get
  manual steps until someone reads their help pages.
- Cloudflare OAuth: needs an app registered by the owner; not built.
- The Cloudflare token form cannot be pre-filled with an end date or a
  single zone: the client picks both, and the grant records what they say.
