# @payroll/marketing-connect-wordpress

Changes to a client's website through **their own WordPress**, with an
application password they make. It reads pages, posts, menus, media and
the SEO fields; proposes a change set as a diff; applies only a set the
client approved, one change at a time, re-reading each; and keeps every
old value so each change can be rolled back. `createWordPressConnector
(options)` gives `siteCheck`, `readPages`, `readPosts`, `readRecord`,
`readMedia`, `readMenus`, `readSeo`, `proposeChanges`, `approveSet`,
`applyChanges` and `rollbackChanges`. Every answer is `ok` or a refusal
with a code (`src/call.ts`); the site's words are data.

## The key

One site and one application password per client. The client makes it
under Users, Profile, Application Passwords and gives it through the
secure form; it is sealed in Secrets under purpose `site-integration`
and opened for one call. The user name is in the host's site record
(`{ baseUrl, user, tokenRef }`), not a secret. The password goes only in
the `Authorization` header (HTTP Basic) and is scrubbed, with its
encoded form, from every message. No password: `not-connected`, saying
what to ask for. The address must be `https://host` with no path or
credentials; `allowLoopback` lets `http://127.0.0.1` through for a
mock server and nothing else. A redirect from the site is a refusal.
`siteCheck` is the free first call: the site's name, the user, whether
that user can edit, and whether the site lists Yoast, Rank Math or the
Redirection plugin.

## Reading

`readPages`, `readPosts` and `readMedia` take `perPage` (1 to 50),
`page` and `search`, and return `next` (the page number, or `null`).
Pages and posts come with their headings in order and their SEO fields;
the raw content only with `content: true`. `readMenus` lists menus and
their items. Reads use `context=edit`, so `raw` text is what is shown.

## SEO fields

Yoast and Rank Math keep a title and a description as post meta
(`_yoast_wpseo_title`, `_yoast_wpseo_metadesc`, `rank_math_title`,
`rank_math_description`). WordPress shows or accepts post meta over
REST only if the site has registered the key, so a key counts as
exposed when it appears in the record's `meta`. Yoast's read-only
`yoast_head_json` is shown when there is no meta. A description change
on a site that exposes no key is refused with `not-exposed`: the site's
developer registers the key; this package never works around it.

## Changes

`proposeChanges(client, { changes })` takes 1 to 50 of:

- `title` (`type`, `id`, `to`), `meta-description` (`type`, `id`, `to`)
- `heading` (`type`, `id`, `level`, `from`, `to`): exactly one heading
  of that level must read `from`
- `alt-text` (`id`, `to`): a media item
- `internal-link` (`type`, `id`, `anchor`, `url`): wraps the one use of
  `anchor` in plain text (not inside a link or a tag); `url` is a path
  or an address on the client's own host, so a page never links out by
  this route
- `redirect` (`from` path, `to` path or https address, `code` 301, 302,
  307 or 308): only where the site lists the Redirection plugin's
  `redirection/v1` namespace; otherwise `no-plugin`

It reads each record, builds each change with its `before`, `after` and
a `diff` for the client to read, and writes nothing. One bad line
refuses the whole set and names it. Edits to one page's content chain:
the second works on what the first would make.

## Approval, applying, undoing

A set carries a `digest` of its changes. `approveSet(client, { set, by })`
records the client's yes against that digest; any edit after it voids
the yes (`not-approved`), as does a set for another client.
`applyChanges` then goes change by change: read, check the value is
still the `before` (else `changed-since`), write the journal line, write,
re-read, and compare. The write's own answer is not trusted: the
re-read decides. The first change that fails stops the run; the rest
are `skipped`. Nothing is retried.

`rollbackChanges(client, { setId, changeIds? })` goes newest first,
puts the old value back and re-reads. A value changed by someone since
is left alone and the run stops (`changed-since`). The journal is the
host's (`Journal`: `put`, `list`); the default is in memory, so a host
that must undo after a restart passes a durable one.

## Not found in the pages (so guarded)

- The Redirection plugin's REST routes (`redirect`, `bulk/redirect/
  delete`) are written from its published API as we know it and are
  **not run against a live site**: the re-read after each write is
  what would show a miss. Check them on the first client site.
- Sites with plain permalinks reach REST at `?rest_route=`; this
  package uses `/wp-json` only. Hosting firewalls that block REST
  writes answer with a page, not JSON; that is `platform-error`.
- Whether `/wp/v2/menus` is open depends on the WordPress version and
  theme; a site without it answers `not-found`.
- WordPress may filter content on save (kses); a write that reads back
  differently is a `platform-error`, the old value is kept, and the
  page is to be checked.
- The wait after a 429 is ours, 10 seconds (`waitMs`).

## Tests

A small WordPress on `127.0.0.1` in the test kit keeps records in
memory and logs every request; the vault is in memory and the password
is made at run time. Nothing calls a live site. No dependency beyond
Node and the repository's own packages.
