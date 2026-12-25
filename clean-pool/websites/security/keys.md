# Keys never go in the page

Anything sent to a browser is public: HTML, script, JSON, source maps.

- Secret keys (payment `sk_` and `rk_`, mail, database, cloud, GitHub) live in
  the host's secret settings and are read by server code only.
- Publishable keys (Stripe `pk_`, a maps browser key) may be in the page. Lock
  each at its maker to the client's domain and to the one service it needs.
- A page that must call a paid service calls our server code, which holds the
  key, limits the rate and passes on only what is needed.
- `.env` is never committed or uploaded; commit `.env.example` with names.
- A key that reached a page, a commit or a chat is spent: make a new one at the
  maker, remove the old, then clean the files. Deleting a commit is not enough.
- The client makes their own keys on their own accounts. We never ask for a
  password (B54).

Checked by: `checking.md` (secret patterns and private files in the built
folder). A pattern list cannot know every kind of key: also read what the
build put in the script files.
