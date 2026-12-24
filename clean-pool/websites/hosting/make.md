# Making the client's hosting PDF

We host no client site (4qt). Every website goes out with a PDF that puts
it on the client's own company and domain (5cr). The delivery step refuses
to send anything without it (`hosting-guide-missing`).

## When

Before delivery: the delivery step takes the PDF as input and builds the
pack: `website.zip` (only the site), beside it the PDF, the reports and a
README.

## Ask the client first (in the chat, no passwords, ever)

1. Which company holds your domain? (the one you pay for the name; this
   is `--company`)
2. Where is your web space, and what is its control panel called? (this is
   `--files`)
3. For web space other than Cloudflare Pages: the server address (an IP
   such as `192.0.2.10`) from that hosting account. Never guess it.
4. Which languages does the client read (5bf)?
5. Tasjeel only: the domain's name servers (`--ns`), which tell its client
   area from its cPanel.

## Make it

```
node tools/domain-connect.mjs hosting-pdf <domain> \
  --client "<name>" --company "<company>" \
  --files cpanel|hostinger|cloudflare-pages|other \
  [--ip <address>] [--ns <name servers>] --out <dir>
```

- The command tries both languages; there is no language option.
- `<dir>` gets `hosting-en.pdf`. Hand it to the delivery as `pack.pdfs`,
  with `pack.host` set to the `--files` value: the site's `.htaccess` or
  `_headers` then travels in `website.zip`, and the other is left out.
- It refuses a missing server address, a bad domain, and Cloudflare Pages
  for a domain held elsewhere. Fix the input, never the message.

## Arabic

The pack's new Arabic has not passed the Arabic check (4me). Without a
passing record the command writes English only and says how many lines
wait. `--draft` writes the Arabic with a DRAFT stamp, for our own review.
A draft is never sent to a client. A client who reads Arabic gets the
English PDF now, and is told in the chat that the Arabic is being prepared.

## Not yet built

No automatic flow makes the PDF at delivery: the runner passes none, so a
no-host order is held until a person makes it. A client with no web space
yet has no server address, and the command refuses without one.
