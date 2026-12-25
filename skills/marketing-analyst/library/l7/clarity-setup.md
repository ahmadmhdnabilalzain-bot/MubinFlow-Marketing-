# Microsoft Clarity setup and reading

Use to add free session recordings and heatmaps to a client site. Consent
rules are in `measurement/replay-and-heatmap-consent.md`; this file is
setup and reading.

Decision rule: install Clarity only after the consent choice is wired,
with masking left on, and read recordings for patterns across about 30
sessions, not single sessions.

## Setup
1. Create a project and copy the install script; Clarity is free [S9607].
2. Install through Google Tag Manager so it follows the consent rules
   of the site ([GTM reference](gtm-reference.md)) [S9607].
3. Verify: the live users view shows data, or a POST to
   `www.clarity.ms/collect` appears in the network tab [S9607].
4. Link to GA4 so recordings open from GA4 reports [S9607].
5. Masking: Clarity masks sensitive content by default; keep it, and
   mask every form and any name or phone on the page [S9607].
6. Cookies: with the cookie setting off, multi-page sessions are not
   linked and consent must be passed in [S9607].

## Reading
- Filter by a goal event, device and source, then watch 30 recordings.
- Signs: rage clicks, dead clicks, excessive scrolling, quick backs.
- Heatmaps: read after at least 1,000 views of the page `[judgment]`.
- Write each finding as page, step, what users did, how many of the
  sessions watched, and a test idea for the Conversion Specialist.

## Traps
- Recording a checkout or patient form unmasked.
- Reading one dramatic session as the pattern.
- Calling a heatmap click cluster a problem without the goal rate.

## Choosing
- Clarity: fits any client, free, with GA link; no support promise.
- Hotjar: fits surveys and feedback widgets; paid, needs the owner.
- GA4 only: fits when no page-level behaviour question exists.

Not run here: no site to install on; steps follow the vendor page.

Sources: [S9607].
