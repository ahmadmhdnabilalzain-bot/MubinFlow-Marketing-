# Making the client's hosting PDF

We host no client site (4qt). Every website goes out with a PDF that puts
it on the client's own company and domain (5cr). Delivery stops without it.

## When

At delivery, once the zip of the site is built. Not before: the PDF names
the zip file.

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
  --zip <name>.zip [--ip <address>] [--ns <name servers>] --out <dir>
```

- The command tries both languages; there is no language option.
- `<dir>` gets `hosting-en.pdf`. Add it to the zip:
  `mkdir guide; cp <dir>/hosting-en.pdf guide/; zip <name>.zip guide/*.pdf`
- The PDF tells the client to remove `guide`, `reports` and `README.txt`
  from the web folder. Never cut those steps: the PDF holds their address.
- It refuses a missing server address, a bad domain, and Cloudflare Pages
  for a domain held elsewhere. Fix the input, never the message.

## Arabic

The pack's new Arabic has not passed the Arabic check (4me). Without a
passing record the command writes English only and says how many lines
wait. `--draft` writes the Arabic with a DRAFT stamp, for our own review.
A draft is never sent to a client. A client who reads Arabic gets the
English PDF now, and is told in the chat that the Arabic is being prepared.

## Not yet built

Delivery does not stop by code yet: `marketingHostingMissing` names a
missing PDF but the delivery step does not call it. Until it does, check by
hand that the zip holds `guide/hosting-en.pdf`.
