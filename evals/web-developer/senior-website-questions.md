# Questions (senior audit, website order): web-developer

Answer from the pack alone. Each shows the expected answer and file.

### Q1
A first visit to the bare domain of a bilingual site arrives with
`Accept-Language: ar`. Do you redirect to the Arabic page, and why?
Expected: No. Serve the default page (with `x-default`) and offer a
  dismissible prompt linking to the Arabic URL. Google advises against
  automatic redirects by presumed language, its crawler sends no
  `Accept-Language`, and W3C calls the header a starting point only.
File: frameworks/locale-routing-and-i18n.md

### Q2
How many cardinal plural forms does Arabic have, and which function picks
one in the browser?
Expected: Six (zero, one, two, few, many, other); `Intl.PluralRules`
  `select()` returns the tag. Never append an "s" to a count.
File: frameworks/locale-routing-and-i18n.md

### Q3
Which counts fall in the Arabic `few` and `many` forms?
Expected: `few` is 3 to 10 (and 103 to 110, and so on); `many` is 11 to 99
  (and 111 and so on).
File: frameworks/locale-routing-and-i18n.md

### Q4
What must the language switcher do on a deep page, and what must it carry?
Expected: Link to the same page in the other language (home only when no
  equivalent exists, and tell the account-manager); be a real `<a href>`
  with `hreflang` and `lang`; carry the query string so campaign tags
  survive.
File: frameworks/locale-routing-and-i18n.md

### Q5
Which event do you use instead of `unload`, and why does it matter for a
3D page?
Expected: `pagehide`. An `unload` listener, often added by a third-party
  tag, makes the page ineligible for the back/forward cache. A restored
  3D page must restart its loop and rebuild a lost context on a
  persisted `pageshow`.
File: frameworks/navigation-speed-and-field-data.md

### Q6
You add speculation rules. What may you prerender, and what do you do
about analytics and the WebGL scene?
Expected: One or two likely, same-origin, side-effect-free next pages.
  Start the scene, media and the page-view hit after activation
  (`document.prerendering`, `prerenderingchange`), so a prerender that
  is never visited does not count or burn the GPU.
File: frameworks/navigation-speed-and-field-data.md

### Q7
How do you read field Core Web Vitals on a page that serves four scene
tiers?
Expected: Send each metric with the tier shown (scene, reduced, video,
  poster), language and device; use the `web-vitals` attribution build;
  report each tier at the 75th percentile, because the average hides the
  failing tier.
File: frameworks/navigation-speed-and-field-data.md

### Q8
Within what limit may a business send a free-form WhatsApp reply, and what
is needed outside it?
Expected: Within 24 hours of the person's last message (the customer
  service window); outside it only a pre-approved template, and only to
  people who opted in.
File: playbooks/whatsapp-lead-handoff.md

### Q9
A form collects a phone number. Is that consent to message on WhatsApp?
Expected: No. Add a separate unticked checkbox with wording on what is
  sent and how to stop, and store the opt-in (answer, wording, language,
  page, time) with the lead.
File: playbooks/whatsapp-lead-handoff.md

### Q10
How do you stop a double tap from creating two leads, and why count the
WhatsApp click as an event rather than a lead?
Expected: A server-made lead id; a repeat submit with the same id is
  ignored. A click only opens a chat; a lead exists when the first
  message arrives, so report both and do not force them to match.
File: playbooks/whatsapp-lead-handoff.md

### Q11
Why must Arabic copy and English copy be frozen in order, and who signs
off the Arabic?
Expected: English is frozen first; any later English change reopens its
  Arabic key with a named owner. The `arabic-editor` writes it and it
  passes the Arabic gate, with no human reader engaged; the
  web-developer never signs off Arabic.
File: frameworks/locale-routing-and-i18n.md

### Q12
Which URL form does Google call not recommended for language versions?
Expected: URL parameters such as `?lang=ar`. Use subdirectories, a
  subdomain or a country domain.
File: frameworks/locale-routing-and-i18n.md
