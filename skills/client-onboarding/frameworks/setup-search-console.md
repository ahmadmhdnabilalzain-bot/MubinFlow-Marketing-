# Set-up: Search Console properties, verification and the sites.list check

Verified: 2026-12-14 on the Search Console help pages and the API
reference [S37800][S37801][S37802][S37803][S37804]. Read when a client
needs Search Console created, when an inherited property must be
checked, or before any API pull. Who owns the asset is decided in
[Google set-up](setup-google.md) (client owns, two owners); this file
holds the exact forms and checks. API query limits are the
[Search Console API file](../../google-data/search-console-api.md).

## 1. Property kinds and the `siteUrl` form

Three kinds [S37801][S37803]:
- URL prefix. `siteUrl`: `https://www.client.ae/` (protocol and
  trailing slash). Covers only URLs that start with that prefix; the
  `http` and non-`www` forms are separate properties. Verify by HTML
  file, HTML tag, Analytics, Tag Manager or DNS.
- Domain. `siteUrl`: `sc-domain:client.ae`. Covers every protocol and
  every subdomain. Verify by DNS record only.
- Platform (creator). `siteUrl`:
  `sc-creator-profile:tiktok.com/user/xyz`; platforms `youtube`,
  `instagram`, `tiktok`, `x`. Verify by an automated link from a
  website property, or by platform login.

Sources: [S37801] for coverage and verification, [S37803] for the
`siteUrl` strings. A URL-prefix `siteUrl` sent without its trailing
slash or with the wrong protocol names a different property, so copy
the string exactly as `sites.list` prints it [judgment]. Platform
properties are rolling out gradually; an account holds up to 1,000
properties [S37801].

## 2. Verification, exact rules [S37800]

Methods and the rule that fails in practice:
- DNS record (TXT or CNAME): Domain and URL prefix. The only method
  for Domain. Verifying `client.ae` covers all subdomains; verifying
  `m.client.ae` does not cover `client.ae`.
- HTML file: URL prefix only. No login on the file; a redirect to
  another domain is refused (same domain and http to https are fine).
- HTML tag: URL prefix only. In `<head>` of a homepage that needs no
  login, within the first 2 MB.
- Analytics or Tag Manager: URL prefix only. Breaks when a template
  drops the snippet.

- A DNS-verified URL-prefix property also verifies the Domain
  property [S37800].
- Verification lasts while the token stays present and valid; Search
  Console re-checks, warns, then removes permissions after a grace
  period. If every verified owner loses it, every user loses the
  property [S37800].
- A child property inherits the parent's verification method
  [S37800]. Data is collected from the day anyone adds the property,
  before verification, but takes a few days to show [S37800].
- Add two methods (DNS plus a second) so one failure does not drop
  access [S37800].

## 3. Owners, users and limits [S37802]

- Owner is verified (token on the site) or delegated (granted in the
  Users and permissions screen, no token). Both have full control.
  Removing a verified owner means removing the token, or they can
  return: the screen lists "Unused ownership tokens".
- Other roles: Full user, Restricted user, Associate. An email group
  cannot be added; each user needs a Google Account.
- Limits: 100 non-owner users per property; delegated owners are added
  until verified plus delegated owners reach 500; verified owners have
  no cap.
- Error "This user may only be added as 'Owner'": the person already
  owns a parent property; add them as owner of the child.

## 4. Numbered check: onboarding a Search Console property

1. Ask the client's owner which properties exist. Done when each is
   named by kind (section 1), not as "the Search Console".
2. If none exists: create a Domain property when the registrar is
   reachable; otherwise a URL prefix for the live canonical form
   (protocol, `www` or not, trailing slash) read from the address bar.
   Done when the canonical form is written in the record.
3. Verify by DNS where possible and add a second method. Done when
   the Ownership verification page lists both and shows verified.
4. Add the client's second administrator as owner (delegated is
   enough). We reach the property through the client's Connect
   consent (4gm), so nobody adds us as a user; only where there is no
   Connect button yet does the client add the agency as Full user.
   Done when Users and permissions shows two owners.
5. Run `sites.list` through the client's Connect consent (scope
   `webmasters.readonly`)
   [S37804]. For each `siteEntry` read `siteUrl` and `permissionLevel`
   [S37803]. Done when every property the plan needs appears with
   `siteFullUser` or `siteOwner`.
6. Treat any `siteUnverifiedUser` row as not usable [judgment]: the
   API names that level but the pages do not say what data it
   returns, so the client verifies before any report is promised.
   Done when none remains.
7. Copy the exact `siteUrl` strings into the access checklist; the
   API takes them only in that form.

Worked case. A dental client has `https://www.client.ae/` (verified
by an old agency's HTML tag) and nothing else. Step 2 adds
`sc-domain:client.ae` by one TXT record at the registrar; step 3 now
shows two methods. The old agency's tag is the unused token: step 4
removes its owner and the tag. `sites.list` then returns two
entries, `https://www.client.ae/` and `sc-domain:client.ae`, both
`siteOwner` for the client, `siteFullUser` for any user the client added. A pull
for the whole brand uses the `sc-domain:` string; the prefix string
would miss the booking subdomain.

Trap: a hosted builder with no DNS access and no tag field. Use the
host's own route first [S37800]; a URL-prefix property is then the
fallback, and the report must say it excludes other subdomains.
