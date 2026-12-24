# Which road each company gets

One PDF holds only the client's company. A name is read either way:
"e& (Etisalat)" and "Etisalat" are the same.

## The company that holds the domain

| Company | What the PDF does | Pictures |
| --- | --- | --- |
| Cloudflare | its record steps, or custom domain for Pages | yes |
| GoDaddy | its record steps | yes |
| Tasjeel | client area; cPanel when `--ns` shows its hosting | some |
| AEserver | its DNS Management steps | none |
| Hostinger | its Domains, DNS steps | none |
| e& (Etisalat) | the nic.ae dashboard buttons | none |
| du | a ready message: du changes records for the client | none |
| any other | the same ready message, naming the company | none |

Cloudflare Pages with a domain at another company is refused: the bare
domain needs its name servers at Cloudflare. Moving name servers can stop
mail, so talk it through first; do not improvise it.

## Where the files go (`--files`)

| Value | Use when |
| --- | --- |
| `cpanel` | the web space panel is cPanel (most UAE shared hosts) |
| `hostinger` | the web space is at Hostinger |
| `cloudflare-pages` | the client's own free or paid Cloudflare account |
| `other` | anything else, or the panel is unknown |

## Mail

Every PDF says: photograph the records first, leave MX and TXT lines,
and what Microsoft 365 and Google mail lines look like. It never tells a
client to delete a mail line.

## What is only the maker's word

Every company step comes from that company's help page, read on 24
December 2026. None was walked on a live account that day. Screens shown
were captured earlier from our own accounts, masked. The e& page does not
name its save button, so the PDF does not either.
