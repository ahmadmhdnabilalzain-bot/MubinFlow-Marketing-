# Depth questions (D29): web-developer

Sources S14800 to S14803 are in `skills/web-developer/sources.md`.
Selection questions give a brief.

### Q1 [Selection]
A shop has 25 orders a week, a developer-less team and a need for a
local pay-later method. WooCommerce or Shopify?
Expected: Shopify unless a custom checkout is required; WooCommerce
needs someone to apply monthly updates. Read each plan page that day.
File: playbooks/woocommerce-setup.md

### Q2 [Expert]
What does the WordPress.org feed say about WooCommerce's PHP floor, and
which PHP does a new build use?
Expected: PHP 7.4 is the plugin floor; build on 8.4 or 8.5 (8.3 ends
2027-12-31).
File: playbooks/wordpress-build-maintain.md

### Q3 [Selection]
A campaign page sits under the client's domain with their editors.
Static CDN or their platform?
Expected: the client's platform; static only on its own subdomain.
File: playbooks/landing-page-build.md

### Q4 [Expert]
Why must a rollback after a shop took orders usually revert code and
not restore the database?
Expected: a restore loses orders and leads made since the backup.
File: frameworks/staging-and-rollback.md

### Q5 [Selection]
A preview deployment needs a payment key. Which?
Expected: the vendor's test key, per environment; never the live key.
File: frameworks/delivery-pipeline-policy.md

### Q6 [Expert]
When is prerendering a next page wrong?
Expected: pages with side effects (logout, add by link, payment) or
pages that are not very likely next visits; bandwidth is wasted.
File: frameworks/prerender-and-passkeys.md

### Q7 [Selection]
A site has a client's own GSAP licence. New effect requested.
Expected: keep what runs, add nothing new in GSAP; use the open tools.
File: frameworks/gsap-to-open-map.md

### Q8 [Expert]
What is a Makani number and how should an address form treat it?
Expected: a 10-digit building-entrance code; optional field beside
P.O. box, no required postcode. [S14803]
File: uae.md

### Q9 [Selection]
A scene page for a clinic, visitors on old phones. Which hero?
Expected: photography or a loop; no scene; calm CSS.
File: library/m13/technique-choice.md

### Q10 [Expert]
Why does a vendor demo's INP not predict yours?
Expected: one page, fast machine, no consent or tags; the field figure
at the 75th percentile, mobile, counts.
File: playbooks/vendor-control-slow-interaction.md

### Q11 [Selection]
A store needs a CSP and has accounts and a tag manager.
Expected: nonce with strict-dynamic, report-only for a week; not a host
allowlist.
File: library/j10/souq-launch-hardening.md

### Q12 [Expert]
How do you decide redesign, repair or leave?
Expected: repair for fixable gaps in the five questions; redesign only
for a right reason no repair fixes; leave when all five are yes.
File: playbooks/redesign-diagnostic.md
