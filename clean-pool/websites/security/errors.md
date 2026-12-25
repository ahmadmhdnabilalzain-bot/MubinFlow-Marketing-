# Error pages and logs

- A 404 page of the client's own: what happened in one plain line, a way back,
  the phone. It must answer with status 404, not 200.
- A server error says "Something went wrong. Quote 3e310c34." and nothing
  else: no stack, path, query, version or database words.
- The log holds that same reference, the path and the reason; never the
  message, the address, a key or a password.
- Never an empty `catch`: log it, then tell the visitor what to do.
```js
try { handle(req, res); } catch (e) {
  const ref = randomUUID().slice(0, 8);
  console.error(JSON.stringify({ ref, path, err: e.message }));
  res.writeHead(500, { ...headers, 'content-type': 'text/html' });
  res.end(`<p>Something went wrong. Quote ${ref}.</p>`);
}
```
Error answers carry the security headers too (`hosts.md`). Turn off folder
listings and server version lines.

Seen: a forced error answered only the reference, the log held the cause;
the 404 page showed at 1440 and 390 with status 404.
