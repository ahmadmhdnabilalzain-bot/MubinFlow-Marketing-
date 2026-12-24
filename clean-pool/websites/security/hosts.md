# Putting the headers on the client's host

We host nobody (B54). The client's host decides how headers are set. Set
them, then check the live address (`checking.md`).

| Host | File | Tried here? |
|---|---|---|
| Netlify, Cloudflare Pages | `_headers` in the built folder | maker's page |
| Apache, most cPanel | `.htaccess` in the web root | Apache 2.4.58 |
| nginx | server block, by whoever runs it | nginx 1.24.0 |
| Vercel | `headers` in `vercel.json` | maker's page only |
| Windows IIS | `customHeaders` in `web.config` | maker's page only |
| a host with no header setting | meta policy only | say what is missing |

- Cloudflare: `_headers` does not reach answers from Pages Functions; those
  set their own. 100 rules, 2,000 characters a line (maker).
- A host that cannot send headers: the frame and https headers are then
  missing. Say so in the hand-over, in plain words. Do not hide it.
- Other hosts and site builders: not in the pool yet.

## Apache
The builder writes the header block. Add under it:
```
Options -Indexes
ErrorDocument 404 /404.html
<FilesMatch "^\.">
  Require all denied
</FilesMatch>
```
Seen: page 200 with all six headers, missing address 404 showing our page,
`/.env` 403. `.htaccess` works only where the server allows overrides.
`ServerTokens Prod` is in the server's own config, not in `.htaccess`.

## nginx
Put the six `add_header ... always;` lines in one file and include it:
```
server_tokens off; autoindex off;
error_page 404 /404.html;
client_max_body_size 6m;
include /etc/nginx/site-headers.conf;
location ~ /\.(?!well-known) { return 404; }
```
The trap, seen here: a `location` with any `add_header` of its own drops all
the server's headers (0 of 6 answered). Include the file again inside it.
Without `always` an error answer goes out bare (maker).
