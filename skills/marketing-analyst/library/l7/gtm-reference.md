# Google Tag Manager reference

Use when a tag, trigger or variable must be built, debugged or handed
over. The data layer and event names are in the measurement pack; this
is the container itself.

Decision rule: change nothing in a live container except through a
workspace, a preview and a named version; if preview does not show the
tag firing once on the right trigger, do not publish.

## Parts
- Container: one per site or app, named by the top-level URL [S9608].
- Tag: what runs (a GA4 event, an ad pixel). Trigger: when it runs.
  Variable: a value a tag or trigger reads [S9609].
- Workspace: a draft; version: a published snapshot with a name and
  note; environments: staging copies for testing.

## Method
- Rule: one GA4 configuration, then one event tag per event name, each
  with a trigger that names the event (custom event from the data
  layer) and not a click on a loose CSS class.
- Starting point: variables as "data layer variable" with a default
  value; a "constant" variable for the measurement id.
- Consent: tags that store data wait for the consent signal; set the
  tag's consent checks and do not fire before the choice
  ([consent](../../frameworks/consent-and-privacy.md)) [S9609].
- Debug: Preview opens Tag Assistant; check each event's tags fired,
  tags not fired, the data layer and variable values at that moment
  [S9608].
- Naming: `GA4 - event - purchase`, `TRG - dl - purchase`,
  `DLV - ecommerce.value`; the name says kind, source and value.
- Handover: export the container JSON, list the versions, and write
  who may publish.

## Traps
- Two tags firing one event (a hard-coded tag plus GTM) double counts.
- A trigger on "All pages" for a purchase tag fires on every page.
- Publishing from the default workspace with unreviewed changes in it.
- Custom JavaScript variables that read personal data from the page.

## Choosing
- GTM web container: fits sites with several tags and a changing
  plan; does not fit a one-tag site that never changes (a direct tag
  is simpler).
- Server container: fits server-side tracking, longer cookie life and
  data control; advice only, as the client hosts and pays it; we host
  nothing; see `measurement` pack.
- Data layer events: fit purchase, lead and form steps; clicks on CSS
  classes fit only throwaway tests.

Not run here: no container exists in this environment; steps follow
the vendor pages above.

Sources: [S9608], [S9609].
