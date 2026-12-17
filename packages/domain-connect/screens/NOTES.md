# Guide screens: capture notes

Captured on 2026-12-17 from the owner's own signed-in accounts.
Nothing was saved, bought, signed up for or changed. Each form was
cancelled. Example values: A record, name @, value 192.0.2.10.

## How the pictures were taken

- Browser: the built-in browser pane, not Chrome. Chrome was not
  connected to this session.
- Viewport emulated at 1440x900, light colour scheme, English
  interface, 100% zoom. The pane returns pictures at 800x499, so each
  PNG is a crop of that smaller image, not a full 1440x900 capture.
- Each picture is cropped to the part the step is about. Sidebars,
  names, account icons, other domains and record lists are left out.
- The pictures as captured showed our own domains, a renewal date and
  records. They are no longer kept (LEDGER 4ne). Clients see only the
  masked pictures in `masked/`, made by `node tools/domain-connect.mjs
  mask` from `masks.json` (covers over our details, red boxes on the
  thing to click). Nothing else is drawn or generated.

## Screens

| Screen id | Result | Note |
| --- | --- | --- |
| cloudflare.sign-in | skipped | Already signed in; not signed out. |
| cloudflare.open-dns | captured | DNS records page, top part. |
| cloudflare.add-record | captured | Filled in, then Cancel. |
| cloudflare.check-list | captured | Nearest screen, see below. |
| cloudflare.tell-us | skipped | Chat step, no screen. |
| godaddy.sign-in | captured | Portfolio after sign-in, top part. |
| godaddy.pick-domain | captured | Domain page, Overview tab. |
| godaddy.open-dns | captured | DNS tab, DNS Records sub-tab. |
| godaddy.add-record | captured | Filled in, then Cancel. |
| godaddy.verify | skipped | Appears only on Save. Not pressed. |
| godaddy.tell-us | skipped | Chat step, no screen. |
| tasjeel.sign-in | captured | Empty sign-in form, before sign-in. |
| tasjeel.pick-domain | captured | One row of My Domains, own domain. |
| tasjeel.open-dns | captured | Left menu of the domain page. |
| tasjeel.zone | skipped | A zone already exists; no question. |
| tasjeel.add-record | captured | Row filled in, page then left. |
| tasjeel.save | captured | Nearest: buttons shown, not pressed. |
| tasjeel.tell-us | skipped | Chat step, no screen. |
| tasjeel-cpanel.* | skipped | No active cPanel plan for our domain. |
| aeserver.* | skipped | Not signed in; bot check on sign-in. |

AEserver: the sign-in sits behind a "Performing security
verification" page. That was not completed.
Tasjeel cPanel: the only cPanel plan in the account is cancelled and
is not for our domain, so there was nothing to open.
Tasjeel pictures are crops that leave out the account name, the
support pin and the other domains. The pick-domain picture is a single
row, so the list heading is not in it.

## Differences: Cloudflare (guide read 2026-12-16)

- Guide: "open the DNS Records page". Today: pick the domain, then
  the left menu "DNS", then "Records". Title: "DNS records for ...".
- Extra prompt on first visit: a "Welcome to the new DNS experience"
  dialog ("A few things have moved"). Closed with X.
- Button is "+ Add record", as in the guide.
- Guide: "Value". Today the A record field is "IPv4 address". The
  other fields are "Type" (default A), "Name" (hint "Use @ for
  root"), "Proxy status" and "TTL".
- Proxy status defaults to "Proxied". Toggling it shows "DNS only".
  The guide says "DNS only (grey cloud)"; the label now reads
  "DNS only" next to a grey cloud, so this holds.
- TTL shows "Auto", the guide says "Leave TTL as it is": it holds.
- Extra: a collapsed "Record Attributes" row, and a live sentence at
  the top ("<domain> points to 192.0.2.10.").
- Buttons are "Save" and "Cancel", as in the guide.
- check-list: the real screen appears only after Save. The picture
  is the record list, the nearest screen without saving.
- Not checked: the CNAME form's field names.
- No two-factor prompt was seen.

## Differences: GoDaddy (guide read 2026-12-16)

- Sign-in: the owner signed in. No sign-in form or two-factor prompt
  was captured. A cookie banner ("Decline") and a ".web launch"
  pop-up (closed with X) appeared first.
- Pick domain: the list is called "Domain Portfolio", with tabs
  "GoDaddy Domains" and "External Domains". Selecting a name opens
  a page with the tabs "Overview", "DNS", "Products" and "Activity
  Log". The guide calls it "Domain Settings"; the page does not
  use that title.
- Open DNS: after "DNS" there are sub-tabs "DNS Records",
  "Forwarding", "Nameservers", "Hostnames", "DNSSEC", "Advanced".
- Extra cards above the records: "Connect Your Domain in Minutes",
  "Easily verify domain ownership", "Create MX records".
- "Add New Record" sits below those cards. It opens a "New Records"
  panel. The Type menu starts at "Choose an option".
- Fields: "Type", "Name" (hint "@ or www"), "Value" (hint
  "XX.XX.XX.XX") and "TTL".
- TTL default is "1/2 Hour". The guide says "1 hour". This is a
  mismatch.
- Extra buttons: "Add More Records", "Add another value".
- "Save" stays disabled until the fields are filled.
- "Cancel" asks "You have unsaved changes"; the answer "Yes,
  Cancel" discards the form. Nothing was saved.
- verify: not reached. It would follow Save, and Save was not
  pressed.

## Differences: Tasjeel.ae (guide read 2026-12-16)

- Sign-in: the page is titled "Secure Client Login" with "Email
  Address", "Password", "Forgot?" and a "Login" button. After login
  the dashboard shows a notice advising two-factor authentication.
  No code was asked for at login.
- Pick domain: the My Domains list shows each domain as a link, plus
  a "Manage" button per row. Both work. The page opened is titled
  "Managing <domain>". I reached the list by its address, not by the
  "Domains" menu, so the menu path was not tested.
- Open DNS: the left menu "Manage" holds "Overview", "Auto Renew",
  "Nameservers", "Contact Information", "Private Nameservers", "DNS
  Management", "Manage DNS" and "Get EPP Code". "DNS Management"
  matches the guide. "Manage DNS" below it is plain text, not a link.
- The page it opens is "DNS Manager" ("BusyRack DNS Manager"). It
  shows a warning: "Your domain name doesn't have the same
  nameservers as NS records in this zone." The guide does not
  mention it.
- Zone: a zone already existed, so "Create DNS zone?" never showed.
- Add record: the form is a section "Add a new DNS record" at the
  bottom of a long list. Columns are "Host Name", "TTL", "Type",
  "Value" in that order. The guide says Name, Type, Value. The host
  box has the domain as a suffix. TTL starts at 14440, Type at A, and
  the value box is labelled "Address/Value:".
- Buttons: "+ Add More" and "Save Changes". A second "Save Changes"
  sits under the existing records, next to "Reset DNS Zone!" and
  "Delete DNS Zone!". The guide does not say which one to press.
- Nothing was saved: the row was typed in, then the page was left.

## Other providers

Official help pages on adding an A and a CNAME record. The links are
in `sources.md` in this folder (long lines).

- Namecheap, A record: found (first link in `sources.md`).
- Namecheap, CNAME: found (second link in `sources.md`).
- du: no self-service page found. A du document says record
  changes go through the Account Manager or business customer care
  (third link). It also offers managing the domain at GoDaddy, where
  the GoDaddy guide applies.
- e& (Etisalat): no official help page found. Third-party steps
  (Datahash, unofficial, with its own screenshots; link in
  `sources.md`): sign in to the domain dashboard, search for the
  domain, click Manage, click Edit under DNS Manager, click "ADD MORE
  CNAME". That page covers CNAME only. The A record steps are not
  confirmed. The .ae registry FAQ lists A and CNAME procedures
  (link in `sources.md`); its pages were not opened.
- No screenshots were taken for du or e&: no account. Third-party
  pictures are not copied into this repository.
- Other registrars in the owner's accounts: none beyond Cloudflare
  and GoDaddy.
