# Environments, containers and secrets

Verified: 2026-12-14 (Twelve-Factor, OWASP, Docker, GitHub pages read;
a pattern scan run here).
Re-read 2026-12-14, settings checked against each page: Twelve-Factor,
OWASP, Docker build secrets, GitHub secret scanning
[S20630][S20631][S20632][S20633].

Use when: a project has staging and production, API keys, a
Dockerfile, or a key was pasted into a chat or committed. Not for: the
build tool's own variable rules (see [build tools](../f4/build-tools.md));
login design (see [auth](../f4/auth.md)).

Map: where config lives from "Config"; what a secret is from "Secrets";
builds from "Docker"; leaks from "When a key leaks"; the choice from
"Choosing".

## Config

- Rule: config that differs by deploy lives in the environment, not in
  code. The test: could the repository be made public now without
  exposing a credential. [S8615] Twelve-Factor stores config in
  environment variables, not config files, which are easy to commit,
  and warns that named groups (`staging`, `qa`, `joes-staging`) do
  not scale: each deploy takes its own variables. [S20630]
- Names: one `.env.example` in the repository with every name and no
  value; the real `.env` is git-ignored.
- Three places: local (`.env`), staging, production. Each has its own
  keys; never one key for all three. [judgment]
- Trap: a public build variable. Variables a bundler exposes to the
  browser (a prefix such as `NEXT_PUBLIC_` or `VITE_`) are public by
  design; a secret there is published. [judgment]

## Secrets

- Rule: store, hand out, rotate and audit centrally with the least
  access that works; one shared key makes a leak impossible to trace.
  [S8616] OWASP names the parts: centralised storage, provisioning,
  auditing and rotation, least privilege, and dynamic (short-lived)
  credentials where the backing service supports them. [S20631]
- Starting point for a small studio: the host's secret store (the
  platform's environment settings), per-environment keys, one named
  owner per key, a rotation date in the register. Depart to a vault when
  several services and people share secrets. [S8616][judgment]
- Prefer short-lived and narrow keys: read-only where read is enough,
  one per service. [S8616]
- Never in: code, chat, tickets, screenshots, build logs, front-end
  bundles, a client's email thread.
- Scanning: turn on secret scanning and push protection where the host
  offers them, so a committed credential is flagged and a push can be
  blocked. [S8618] Cost, read 2026-12-14: scanning runs free on public
  repositories; on an organisation's private repositories it needs
  GitHub Secret Protection on a Team or Enterprise Cloud plan. Ask
  which plan the client holds before promising it. [S20633]

## Docker

- Rule: build secrets are not `ARG` or `ENV`; those stay in image
  layers and history. Use a build secret mount:
  `RUN --mount=type=secret,id=npmtoken ...`, read from
  `/run/secrets/npmtoken` during that step only. [S8617] Docker says
  build arguments and environment variables are inappropriate for
  secrets because they persist in the final image. Pass the secret
  with `docker build --secret id=npmtoken,src=./npmtoken.txt .` or
  `--secret id=npmtoken,env=NPM_TOKEN`. [S20632]
- Runtime secrets come from the platform at start, not baked in.
- Multi-stage builds: build in one stage, copy only the output into a
  slim last stage, so tools and tokens do not ship. [judgment]
- Trap: `COPY . .` before `.dockerignore` lists `.env`; the file is in
  the image. [judgment]
- Not run here: the Docker client (29.9.3) is present but no daemon
  runs (`docker info` cannot reach the socket), so no build ran; the
  mount syntax is from [S8617].

## When a key leaks

1. Revoke or rotate at the provider first; deleting the commit does
   not un-leak it.
2. Find what the key could reach and read that service's logs from the
   leak date.
3. Replace it everywhere, with a new name or version.
4. Remove it from history only after rotation, and only if useful.
5. Record cause and prevention in the handover. [S8616][judgment]

## Ran here

- A pattern scan of a sample file with fake keys (a line `API_KEY=` with
  40 characters and one `-----BEGIN PRIVATE KEY-----` line) with
  `grep -E -c` counted 2 hits; a clean file counted 0. It is a
  tripwire, not a scanner: it misses encoded keys. Not run: GitHub
  secret scanning (needs the client's repository settings) and a
  Docker build.

## Choosing

- Host environment settings: a studio build on one host. Misfit: ten
  services and a team that rotates keys weekly.
- A vault (a managed secrets service): many services or people, audit
  needs. Misfit: a brochure site; the running cost and set-up exceed
  the risk.
- Encrypted file in the repository: a small team without a vault, if
  the decryption key is held elsewhere. Misfit: anything where the
  decryption key must sit in the same repository.
- Build secret mounts: any private package token in a Docker build.
  Misfit: no Docker in the project.

## Quality gate

- `.env.example` exists; real values are not in history.
- Each key has an owner, scope, environment and rotation date.
- No secret in a client bundle, image layer, log or ticket.
- Scanning or the tripwire runs in CI; the leak steps are in the
  handover.
