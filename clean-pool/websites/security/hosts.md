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

## Netlify and Cloudflare Pages: `_headers`
```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
```
A path line, then each header indented by two spaces. All six from
`headers.md`. Do not upload this file to Apache or nginx.

## Apache
The builder writes the header block; by hand it is one line for each header:
```
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
</IfModule>
```
Above it, to move http to https (seen: 301 keeping the path and query):
```
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
```
Behind a proxy that ends https this loops: use the host's own https switch.
Under the headers:
```
Options -Indexes
ErrorDocument 404 /404.html
RedirectMatch 404 "/\.(?!well-known(/|$))"
<FilesMatch "^(_headers|_redirects)$">
  Require all denied
</FilesMatch>
```
Seen: page 200 with all six headers, missing address 404 showing our page,
`/.env` and `/.git/config` 404, `/_headers` and `/_redirects` 403,
`/.well-known/security.txt` 200. `RedirectMatch` needs `mod_alias`, which a
plain dot-file `FilesMatch` does not: that one misses `/.git/config`.
`.htaccess` works only where the server allows overrides.
`ServerTokens Prod` is in the server's own config, not in `.htaccess`.

## nginx
http to https, in its own `server` on port 80 (seen: 301):
```
return 301 https://$host$request_uri;
```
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
