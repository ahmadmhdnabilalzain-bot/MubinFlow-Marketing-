# The settings file for each kind of host

The build writes `_headers` and `.htaccess` into the site. Do not edit them
by hand: change `tools/lib/site-headers.mjs`.

| Client's host | File | Tried here |
|---|---|---|
| Apache (much shared hosting) | `.htaccess` | yes, Apache 2.4.58 |
| Their own nginx server | the block below | yes, nginx 1.24.0 |
| Netlify, Cloudflare Pages | `_headers` | no: see `speed/not-yet.md` |

## Apache

Seen: home page, script and styles sent gzipped; AVIF, WebP, GLB, WASM,
WebM, MP4 with the right types and not compressed; byte range answered 206.
It needs `mod_headers` and `mod_deflate`, and the host must allow
`.htaccess`. Without them the file is silently skipped, so check the live
address (below).

## nginx

Put inside `server { }`, with the client's own `root`. The security headers
are added from `security/`, the same values as `_headers`; an `add_header`
inside a `location` replaces those above it, so repeat them in each.
```nginx
include /etc/nginx/mime.types;
types {
  model/gltf-binary glb;
  application/manifest+json webmanifest;
}

gzip on;
gzip_vary on;
gzip_proxied any;              # also behind a proxy
gzip_min_length 1024;
gzip_types text/css text/plain text/javascript application/javascript
           application/json image/svg+xml application/manifest+json;
error_page 404 /404.html;

location / {
  add_header Cache-Control "public, max-age=300, must-revalidate";
}
location ~ ^/(fonts|img)/ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
location ~ (^/assets/|\.webmanifest$) {
  add_header Cache-Control "public, max-age=3600, must-revalidate";
}
```
`sudo nginx -t` must say "successful" before a reload. The block is only
what goes in `server`; their `listen`, name and certificate stay. HTTP/2 is
not set here (`speed/not-yet.md`): run the check and tell the client if the answer
is HTTP/1.1.

## Check the live address

Name a text file over 1 KB: smaller ones are sent as they are, rightly.
`text/html` is compressed without being listed. Also read the first line
for `HTTP/2`.

```sh
U=https://the-client.ae
for f in / /img/NAME.webp /assets/NAME.js; do
  curl -sI -H 'Accept-Encoding: br, gzip' $U$f |
    grep -iE '^(HTTP|cache-control|content-encoding|content-type)'
done
curl -sI -r 0-99 $U/assets/FILM.mp4 | head -1     # 206
curl -s -o /dev/null -w '%{http_code}\n' $U/no-such-page   # 404
```
