# How it is checked before "done"

## Code does this
```
node tools/lib/site-secure.mjs <built folder>
```
The delivery gate runs the same rules (`siteFileFaults`). It refuses:
- private files: `.env`, `.git`, `node_modules`, `package.json`, keys, source
  maps, database dumps, backups, logs;
- a secret key in any shipped text file;
- a form sent over http; email, phone or password sent with `GET`;
- a file field with no `accept`;
- an outside script or style with no `integrity` (payment and challenge
  makers excepted);
- a tracker tag that loads before a yes;
- a content policy that lets any script run.
The gate also asks for both header files and the headers in them.
It reads markup as written: a script that adds a tag later is not seen.

## A person or a browser does this, on your own build or their address
1. `curl -sI https://<address>/` and `/a-page-that-is-not-there`: six headers
   on both, 404 status on the second.
2. `/.env`, `/.git/config` and, on Apache or nginx, `/_headers` answer 403 or
   404.
3. Open in a browser: the console is silent, at 1440 and 390.
4. The form tests in `forms.md`; one real send seen arriving.
5. `http://` moves to `https://`; the certificate is good.
6. Every outside origin in the network list is on your list.

Write down what was run and what it answered. What was not run is said as not
run. No word of compliance or certification (B35).
