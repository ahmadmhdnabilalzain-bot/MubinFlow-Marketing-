# GTM web container: structure, triggers, variables, release

Verified: 2026-12-13. From Google Tag Manager help and the data layer
guide; ids in [sources](sources.md).

Use when building, auditing or handing over a client's web container,
choosing a trigger, writing a variable, or releasing a change.

## Map

Sections in order: account and access; naming; the Google tag; trigger
order and types; data layer; variables; tag firing options and
sequencing; workspaces, versions, environments; failure modes.

## Account and access

- Account level: view or administer. Container level: read, edit,
  approve, publish [S4130]. Keep at least two administrators and keep
  the account owned by the client's organisation, not the agency
  [S4130].
- Decision rule: the client creates the container under their own
  Google login and gives the agency Publish on the web container and
  Edit on the server container. Approve is for the second pair of
  eyes (the performance lead or analyst), see the playbook.
- Trap: the agency creates the container on its own login; when the
  contract ends, the client has no access to their tags.

## Naming

[judgment] One scheme, readable in the tag list at a glance:
- Tags: `GA4 - event - purchase`, `GAds - conv - lead`,
  `Meta - pixel - PageView`.
- Triggers: `CE - lead_submit` (custom event), `PV - /contact`,
  `Click - Book button`.
- Variables: `DLV - ecommerce.value`, `Const - GA4 ID`,
  `JS - cookie consent state`.
- Folders: Analytics, Ads, Consent, Utility.
Version names: `2026-12-13 add lead event (ticket 14)`.

## The Google tag

- One Google tag per site with the Tag ID, then Google Analytics
  destinations and event tags [S4131]. Do not paste a gtag.js snippet
  as well as the GTM Google tag; the site then sends every event twice
  (see [property set-up](ga4-property-setup.md), failure 1).
- Configuration settings (cookie domain, user properties, debug mode,
  `send_page_view`) sit in the tag; one place, not in each event tag
  [S4131][judgment].

## Trigger order and types

Page view triggers fire in this order: Consent Initialization,
Initialization, Page View, DOM Ready, Window Loaded [S4128].

- Consent Initialization: only for the tags that set or update consent;
  it fires before every other trigger [S4121]. Not for pixels.
- Initialization: tags that must run before Page View, for example the
  Google tag [S4128].
- Page View: fires as loading starts; use when no DOM data is needed
  [S4128]. DOM Ready: after the HTML is parsed; for tags that read the
  page [S4128]. Window Loaded: after images and scripts [S4128].
- Custom Event: fires on a data layer `event` key [S4142]. Default for
  anything the site developer sends: `lead_submit`, `purchase`.
- Click and form triggers read the page. Decision rule: use them only
  when the developer cannot change the site, and add a condition such
  as `Click URL contains /book` so the trigger is not tested on every
  click [S4128][judgment]. Trap: Just Links versus All Elements: an
  icon inside a link is the click target, not the link; use Click
  Element matches CSS selector `a[href*="/book"], a[href*="/book"] *`.
- Trigger groups, timer, scroll depth, element visibility: use sparingly;
  each adds listeners on every page [judgment].
- Regex triggers: anchor them (`^/en/book$`); the Arabic and English
  pages (`/ar/`, `/en/`) need separate or alternated paths.

## Data layer

- Create `window.dataLayer = window.dataLayer || [];` before the
  container snippet [S4142]. Pushes with an `event` key fire Custom
  Event triggers; the `gtm` object carries `uniqueEventId` and trigger
  ids [S4142].
- Decision rule: the developer pushes events; the container reads
  them. Event names follow GA4 (`purchase`, `generate_lead`) so a
  GA4 event tag takes the name as it is ([taxonomy](event-taxonomy.md)).
- Ecommerce: clear the previous object first
  (`dataLayer.push({ecommerce: null})`), then push the new one;
  otherwise old `items` merge into the new event [S4142][S4144]
  [judgment, standard Google practice].
- Trap: the dataLayer is a queue; a value pushed after the tag fired is
  not seen. The developer pushes before the `event` push, in one
  object, not as two.
- Never push personal data (email, name, phone) in clear. Where
  enhanced conversions need it, hash in the page or let the Google tag
  do it [S4140].

## Variables

- Types you need: Data Layer Variable, Constant, Lookup Table, RegEx
  Table, Custom JavaScript, Auto-event variable, Custom event
  [S4151].
- Decision rule: Data Layer Variable first; Constant for IDs (`G-`,
  `AW-`) so one edit changes all tags; Lookup table for currency or
  language mapping; Custom JavaScript last. Custom JavaScript runs on
  every page evaluation and breaks silently on a script error
  [judgment].
- Built-in variables: switch on only those used (Click URL, Page Path,
  Form ID); each one is parsed [judgment].
- Cookie variable names must match the case of the cookie.

## Tag firing options and sequencing

- Once per event (default for event tags), once per page, or
  unlimited. Purchase tag: once per event, never unlimited [judgment].
- Sequencing: a setup tag fires before the primary tag and a cleanup
  tag after; the primary tag can be told not to fire if the setup tag
  fails; web containers only [S4143]. Use for a consent or ID set-up
  that must finish first.
- Tag pausing, scheduling and blocking triggers: block the tag on test
  and staging hosts with `Page Hostname does not equal` the live host,
  rather than relying on the filter [judgment].
- Custom HTML tags: the last resort; they run raw script with the
  site's rights. Decision rule: use a community or Google template
  instead; if Custom HTML is unavoidable, review the source host and
  give it a consent requirement [judgment].

## Workspaces, versions, environments

- Default workspace plus two more on a regular account; unlimited in
  360 [S4129]. Use one workspace per change; resolve conflicts before
  Submit [S4129].
- Submit: Publish and Create Version, name, description, environment
  [S4127]. Every publish records a version; revert by publishing an
  earlier version [S4127].
- Environments: Live is the default and always points at the published
  version; create Dev and QA, install each environment snippet on that
  server, publish a version to it [S4125]. A shareable preview link
  works without installing a snippet [S4125].
- Rule: every change goes Preview, QA environment, then Live; one
  change per version so a revert undoes one thing [judgment].

## Failure modes

1. Double Google tag.
2. Event tag trigger on All Pages; the event fires on every page.
3. Click trigger on an icon child element.
4. `ecommerce` not cleared; items leak between events.
5. Constant IDs hard-coded in ten tags; one is missed on a change.
6. Published from the default workspace with another person's draft in
   it. Read the Workspace Changes list before every Submit.
7. Agency owns the account.

## Choosing

- One analyst, one site: the default workspace is enough; two people
  or an agency beside the client's team: one workspace each, the limit
  being the default plus two on a regular account [S16511].
- Many near-identical tags: consolidate with a lookup table or regex
  table variable, as Google advises for container size [S16512].
- Folders by tool or by project; names in the pattern item type, app,
  detail [S16512].
- Large tag count slowing the workspace: remove unused items first,
  then merge.

## Traps

- Opening a fourth workspace: not allowed outside 360; version or
  delete one first [S16511].
- Publishing with ignored conflicts: ignored changes are overwritten
  by your workspace at version time [S16511].
- Forgetting that a published workspace is deleted and the default one
  is recreated; do not keep notes in it [S16511].
