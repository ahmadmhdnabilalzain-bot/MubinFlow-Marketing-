# Backups, before and after

- The delivery zip is the client's copy of the site: tell them to keep it.
- Before changing anything on their host, download what is there and keep it,
  dated, so it can be put back.
- A site with data (bookings, orders) needs that data backed up on a schedule
  the client's host or database offers, kept away from the live server, and
  one restore tried before launch.
- A backup never lies in the web root, and never in the built folder.
```
tar -czf site-2026-12-24.tar.gz -C site .
sha256sum site-2026-12-24.tar.gz > site-2026-12-24.sha256
sha256sum -c site-2026-12-24.sha256
mkdir restore && tar -xzf site-2026-12-24.tar.gz -C restore
diff -r site restore
```
Seen: checksum OK, the restored folder matched. Database and provider
backups: not in the pool yet.
